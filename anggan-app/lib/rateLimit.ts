// Fixed-window in-memory rate limiter, edge-safe (no Node APIs), used
// by middleware.ts to slow floods against our own API routes.
//
// Honest limits: the buckets live in one server instance's memory.
// They reset on cold start and are not shared across instances or
// regions, so this is free flood protection, not a perfect
// distributed limit. A shared store (for example Redis) would need a
// new paid service, which the owner has not approved. Direct
// browser-to-Firestore writes never pass through middleware by
// design; those stay gated by Firestore rules validation and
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
