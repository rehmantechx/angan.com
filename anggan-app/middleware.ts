// Middleware protection, added 25 Dec 2026 on the owner's order
// after an honest report found no middleware and no live custom
// rate limiting.
//
// Scope is deliberately narrow: only POST floods against our own
// public API routes are limited, by client IP, with generous limits
// real visitors never reach. Public pages, GET APIs, static files,
// sitemap and robots are never limited, so visitors and Google
// indexing are untouched.
//
// Deliberately NOT limited here:
// - POST /api/auth/login: live office login falls back to Firebase
//   Auth when MySQL is off, and Firebase throttles repeated wrong
//   passwords itself. Limiting this route in middleware would block
//   that fallback and could lock the office out. In MySQL mode the
//   route itself limits failed attempts per email.
// - Office write routes (settings, projects, blogs, agencies,
//   services, users, order, seed, restore): guarded by the office
//   session check in MySQL mode and 503 while MySQL is off. Limiting
//   them could break dashboard saves.
// - Direct browser-to-Firestore writes (live enquiry and listing
//   create): they never pass through middleware. Firestore rules
//   exact-field validation is their gate.
//
// Limits are per IP. Pakistani mobile networks share public IPs
// (carrier NAT), so every limit is set far above real use and only
// stops scripts and floods. Counting uses one shared store across
// instances when the Upstash env vars are set, and falls back to
// in-memory buckets when they are absent or the store is down, see
// lib/rateLimit.ts. Either way the limits, windows and reply shapes
// below are identical, and a store problem never blocks a visitor.
import { NextResponse, type NextRequest } from "next/server";
import { checkRateLimitShared } from "./lib/rateLimit";

type Rule = {
  limit: number;
  windowMs: number;
  maxBodyBytes: number;
  // Chat answers carry a "reply" field the widget shows directly.
  chatReply?: boolean;
};

const RULES: Record<string, Rule> = {
  // Chatbot: protects the model quota when the API key is live.
  // A real visitor sends a message every few seconds at most.
  "/api/chat": { limit: 30, windowMs: 60_000, maxBodyBytes: 128 * 1024, chatReply: true },
  // Public enquiry create (real path after MySQL switchover; live
  // route answers 503 and the browser falls back to Firestore).
  "/api/enquiries": { limit: 20, windowMs: 10 * 60_000, maxBodyBytes: 64 * 1024 },
  // Public listing create (same switchover note as enquiries).
  // Body carries photo URLs, not photo files, so 256 KB is generous.
  "/api/listings": { limit: 20, windowMs: 10 * 60_000, maxBodyBytes: 256 * 1024 },
  // Cloudinary signature helper. The upload code falls back to the
  // unsigned preset on any failure here, so limiting this route can
  // never break photo upload.
  "/api/upload-signature": { limit: 60, windowMs: 10 * 60_000, maxBodyBytes: 16 * 1024 },
};

function clientIp(req: NextRequest): string {
  // Platform IP first (Vercel sets it, not spoofable by the client).
  // Header fallbacks only cover local and self-hosted runs.
  const platformIp = (req as { ip?: string }).ip;
  if (platformIp) return platformIp;
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim() || "unknown";
  return "unknown";
}

function blocked(rule: Rule, status: number, message: string, retryAfterSec?: number) {
  const body = rule.chatReply ? { reply: message } : { error: message };
  const res = NextResponse.json(body, { status });
  if (retryAfterSec) res.headers.set("Retry-After", String(retryAfterSec));
  return res;
}

export async function middleware(req: NextRequest) {
  const rule = RULES[req.nextUrl.pathname];
  if (!rule || req.method !== "POST") return NextResponse.next();

  const contentLength = Number(req.headers.get("content-length") || "");
  if (Number.isFinite(contentLength) && contentLength > rule.maxBodyBytes) {
    return blocked(
      rule,
      413,
      rule.chatReply
        ? "Sorry, that message is too large. Please send a shorter message, or call our office on +92 3008523399."
        : "Request too large."
    );
  }

  const result = await checkRateLimitShared(
    req.nextUrl.pathname + ":" + clientIp(req),
    rule.limit,
    rule.windowMs
  );

  if (!result.allowed) {
    const res = blocked(
      rule,
      429,
      rule.chatReply
        ? "Sorry, too many messages just now. Please wait a minute and try again, or call our office on +92 3008523399."
        : "Too many tries. Please wait a bit and try again.",
      result.retryAfterSec
    );
    res.headers.set("X-RateLimit-Limit", String(result.limit));
    res.headers.set("X-RateLimit-Remaining", "0");
    res.headers.set("X-RateLimit-Reset", String(Math.ceil(result.resetAt / 1000)));
    return res;
  }

  const res = NextResponse.next();
  res.headers.set("X-RateLimit-Limit", String(result.limit));
  res.headers.set("X-RateLimit-Remaining", String(result.remaining));
  res.headers.set("X-RateLimit-Reset", String(Math.ceil(result.resetAt / 1000)));
  return res;
}

export const config = {
  matcher: ["/api/chat", "/api/enquiries", "/api/listings", "/api/upload-signature"],
};
