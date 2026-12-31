// Unit tests for lib/rateLimit.ts. Run with: npm test
// (Node's built-in test runner, no extra package. The shared-store
// path is tested with a mocked fetch, so no real Upstash account or
// network is needed.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkRateLimit, checkRateLimitShared } from "./rateLimit.ts";

const ENV = {
  UPSTASH_REDIS_REST_URL: "https://example.upstash.io",
  UPSTASH_REDIS_REST_TOKEN: "test-token",
};

function storeReply(count: number, ttlMs: number) {
  return async () =>
    new Response(JSON.stringify({ result: [count, ttlMs] }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
}

// --- Existing in-memory limiter behaviour ---

test("in-memory: allowed under limit, blocked over limit", () => {
  const key = "test-memory-basic";
  const now = 1_000_000;
  assert.equal(checkRateLimit(key, 2, 60_000, now).allowed, true);
  assert.equal(checkRateLimit(key, 2, 60_000, now).allowed, true);
  const blocked = checkRateLimit(key, 2, 60_000, now);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.equal(blocked.retryAfterSec, 60);
});

test("in-memory: window resets after it expires", () => {
  const key = "test-memory-reset";
  const now = 2_000_000;
  assert.equal(checkRateLimit(key, 1, 60_000, now).allowed, true);
  assert.equal(checkRateLimit(key, 1, 60_000, now).allowed, false);
  assert.equal(checkRateLimit(key, 1, 60_000, now + 60_001).allowed, true);
});

// --- Shared store path (mocked fetch) ---

test("shared: allowed under limit, sends atomic EVAL with prefixed key", async () => {
  let seenUrl = "";
  let seenInit: RequestInit | undefined;
  const fetchFn = (async (url: string, init?: RequestInit) => {
    seenUrl = String(url);
    seenInit = init;
    return storeReply(3, 45_000)();
  }) as typeof fetch;

  const result = await checkRateLimitShared("/api/chat:1.2.3.4", 30, 60_000, {
    env: ENV,
    fetchFn,
    now: 5_000_000,
  });

  assert.equal(result.allowed, true);
  assert.equal(result.limit, 30);
  assert.equal(result.remaining, 27);
  assert.equal(result.resetAt, 5_000_000 + 45_000);
  assert.equal(result.retryAfterSec, 0);
  assert.equal(seenUrl, "https://example.upstash.io");
  const headers = seenInit?.headers as Record<string, string>;
  assert.equal(headers.Authorization, "Bearer test-token");
  const body = JSON.parse(String(seenInit?.body)) as string[];
  assert.equal(body[0], "EVAL");
  assert.equal(body[2], "1");
  assert.equal(body[3], "anngan:rl:/api/chat:1.2.3.4");
  assert.equal(body[4], "60000");
});

test("shared: blocked over limit with retry-after from store TTL", async () => {
  const result = await checkRateLimitShared("/api/chat:5.6.7.8", 30, 60_000, {
    env: ENV,
    fetchFn: storeReply(31, 12_500) as typeof fetch,
    now: 6_000_000,
  });
  assert.equal(result.allowed, false);
  assert.equal(result.remaining, 0);
  assert.equal(result.resetAt, 6_000_000 + 12_500);
  assert.equal(result.retryAfterSec, 13);
});

test("shared: store error falls back to in-memory limiter", async () => {
  const failing = (async () => {
    throw new Error("network down");
  }) as typeof fetch;
  const key = "test-store-error";
  const now = 7_000_000;
  const first = await checkRateLimitShared(key, 1, 60_000, {
    env: ENV,
    fetchFn: failing,
    now,
  });
  assert.equal(first.allowed, true);
  // Second hit is counted by the in-memory fallback, so it blocks.
  const second = await checkRateLimitShared(key, 1, 60_000, {
    env: ENV,
    fetchFn: failing,
    now,
  });
  assert.equal(second.allowed, false);
});

test("shared: store HTTP error and bad reply fall back, never fail closed", async () => {
  const httpError = (async () =>
    new Response("nope", { status: 500 })) as typeof fetch;
  const badReply = (async () =>
    new Response(JSON.stringify({ result: "oops" }), {
      status: 200,
    })) as typeof fetch;
  const a = await checkRateLimitShared("test-store-500", 30, 60_000, {
    env: ENV,
    fetchFn: httpError,
    now: 8_000_000,
  });
  assert.equal(a.allowed, true);
  const b = await checkRateLimitShared("test-store-bad-reply", 30, 60_000, {
    env: ENV,
    fetchFn: badReply,
    now: 8_000_000,
  });
  assert.equal(b.allowed, true);
});

test("shared: slow store times out and falls back to in-memory", async () => {
  const hanging = ((_url: string, init?: RequestInit) =>
    new Promise((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () =>
        reject(new Error("aborted"))
      );
    })) as typeof fetch;
  const started = Date.now();
  const result = await checkRateLimitShared("test-store-timeout", 30, 60_000, {
    env: ENV,
    fetchFn: hanging,
    timeoutMs: 25,
  });
  assert.equal(result.allowed, true);
  assert.ok(Date.now() - started < 2_000, "must not hang on the store");
});

test("env absent: never calls the store, in-memory limiter applies", async () => {
  let called = false;
  const fetchFn = (async () => {
    called = true;
    return storeReply(1, 60_000)();
  }) as typeof fetch;
  const key = "test-env-absent";
  const now = 9_000_000;
  const first = await checkRateLimitShared(key, 1, 60_000, {
    env: {},
    fetchFn,
    now,
  });
  assert.equal(first.allowed, true);
  const second = await checkRateLimitShared(key, 1, 60_000, {
    env: {},
    fetchFn,
    now,
  });
  assert.equal(second.allowed, false);
  assert.equal(called, false);
});

test("env half-set: treated as absent, in-memory limiter applies", async () => {
  let called = false;
  const fetchFn = (async () => {
    called = true;
    return storeReply(1, 60_000)();
  }) as typeof fetch;
  const result = await checkRateLimitShared("test-env-half", 30, 60_000, {
    env: { UPSTASH_REDIS_REST_URL: "https://example.upstash.io" },
    fetchFn,
    now: 10_000_000,
  });
  assert.equal(result.allowed, true);
  assert.equal(called, false);
});
