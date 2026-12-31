// Fixed-window rate limiter, edge-safe (no Node APIs), used by
// middleware.ts to slow floods against our own API routes.
//
// Two counters, same limits and windows either way:
// - Shared counter (checkRateLimitShared): when the Upstash Redis
//   REST env vars are set, every server instance increments one
//   shared key, so the limit holds across instances and regions.
//   This is the counter that actually stops a flood on Vercel,
//   where each isolate otherwise keeps its own memory.
// - In-memory fallback (checkRateLimit): used when the env vars are
//   absent, and whenever the shared store errors or times out, so a
//   store problem can never take the site down or fail closed.
//   Honest limits of the fallback: buckets live in one instance's
//   memory, reset on cold start, and are not shared, so on its own
//   it only slows a flood, it does not cap it.
//
// Direct browser-to-Firestore writes never pass through middleware
// by design; those stay gated by Firestore rules validation and
// Firebase Auth throttling.

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSec: number;
};

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

// Hard cap so rotating keys cannot grow memory without bound.
const MAX_BUCKETS = 10000;

function pruneExpired(now: number): void {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now: number = Date.now()
): RateLimitResult {
  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size >= MAX_BUCKETS) pruneExpired(now);
    if (buckets.size >= MAX_BUCKETS && !buckets.has(key)) {
      // Fail open for a brand-new key rather than grow memory
      // without bound. Keys already tracked stay limited.
      return {
        allowed: true,
        limit,
        remaining: limit,
        resetAt: now + windowMs,
        retryAfterSec: 0,
      };
    }
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }
  bucket.count += 1;
  const allowed = bucket.count <= limit;
  return {
    allowed,
    limit,
    remaining: Math.max(0, limit - bucket.count),
    resetAt: bucket.resetAt,
    retryAfterSec: allowed
      ? 0
      : Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
  };
}

// ------------------------------------------------------------------
// Shared counter via the Upstash Redis REST API (plain fetch, no new
// package, edge-safe). Activated only when both env vars are set:
//   UPSTASH_REDIS_REST_URL
//   UPSTASH_REDIS_REST_TOKEN
// Server only, never NEXT_PUBLIC. Values live in Vercel env settings
// and .env.local, never in the repo (see the .env example files).
//
// One Lua script does the whole check atomically on the store:
// increment the key, set the window expiry on first hit, heal a key
// that somehow lost its expiry, and return {count, ttlMs}. Because
// it is a single script, concurrent requests cannot race past the
// limit or leave a key that never expires.

export type SharedRateLimitOptions = {
  env?: {
    UPSTASH_REDIS_REST_URL?: string;
    UPSTASH_REDIS_REST_TOKEN?: string;
  };
  fetchFn?: typeof fetch;
  now?: number;
  timeoutMs?: number;
};

// Short on purpose: if the store is slow, the request must not hang
// behind it. On timeout we fall back to the in-memory limiter.
const SHARED_TIMEOUT_MS = 700;

const INCR_SCRIPT = [
  "local c = redis.call('INCR', KEYS[1])",
  "if c == 1 then redis.call('PEXPIRE', KEYS[1], ARGV[1]) end",
  "local t = redis.call('PTTL', KEYS[1])",
  "if t < 0 then redis.call('PEXPIRE', KEYS[1], ARGV[1]); t = tonumber(ARGV[1]) end",
  "return {c, t}",
].join("\n");

export async function checkRateLimitShared(
  key: string,
  limit: number,
  windowMs: number,
  options: SharedRateLimitOptions = {}
): Promise<RateLimitResult> {
  const now = options.now ?? Date.now();
  const env =
    options.env ?? (typeof process !== "undefined" ? process.env : {});
  const url = env.UPSTASH_REDIS_REST_URL?.trim();
  const token = env.UPSTASH_REDIS_REST_TOKEN?.trim();

  // Not configured: in-memory limiter, exactly as before.
  if (!url || !token) return checkRateLimit(key, limit, windowMs, now);

  try {
    const fetchFn = options.fetchFn ?? fetch;
    const controller = new AbortController();
    const timer = setTimeout(
      () => controller.abort(),
      options.timeoutMs ?? SHARED_TIMEOUT_MS
    );
    let res: Response;
    try {
      res = await fetchFn(url.replace(/\/+$/, ""), {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          "EVAL",
          INCR_SCRIPT,
          "1",
          "anngan:rl:" + key,
          String(windowMs),
        ]),
        signal: controller.signal,
        cache: "no-store",
      });
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) throw new Error("rate limit store answered " + res.status);
    const data = (await res.json()) as { result?: unknown };
    const result = data?.result;
    if (!Array.isArray(result) || typeof result[0] !== "number") {
      throw new Error("rate limit store sent an unexpected reply");
    }
    const count = result[0];
    const ttlMs =
      typeof result[1] === "number" && result[1] > 0 ? result[1] : windowMs;
    const allowed = count <= limit;
    return {
      allowed,
      limit,
      remaining: Math.max(0, limit - count),
      resetAt: now + ttlMs,
      retryAfterSec: allowed ? 0 : Math.max(1, Math.ceil(ttlMs / 1000)),
    };
  } catch {
    // Store error, bad reply or timeout: fail open to the in-memory
    // limiter, never fail closed on a visitor.
    return checkRateLimit(key, limit, windowMs, now);
  }
}
