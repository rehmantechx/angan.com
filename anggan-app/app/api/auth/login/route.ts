// Office login (migration Phase 4): email and password checked
// against the users table in MySQL, bcrypt hash in password_hash.
// On success a row is created in the sessions table and the
// anngan_session cookie is set; lib/session.ts reads that cookie
// for every office API route. Public Google sign-in is untouched:
// it never comes through here. Only the two fixed office accounts
// in OFFICE_EMAILS can sign in; any other email gets the same
// plain 401 as a wrong password, so nothing leaks about which
// check failed. Failed attempts are rate limited in memory: after
// 5 failed attempts for the same email in 15 minutes the route
// answers 429. The in-memory map resets when the server restarts,
// which is fine for two office accounts.
import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getPool } from "../../../../lib/db.mysql";
import { OFFICE_EMAILS } from "../../../../lib/office-emails";
import { dbOr503, errorResponse, readJson } from "../../helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SESSION_DAYS = 7;
const MAX_FAILED = 5;
const WINDOW_MS = 15 * 60 * 1000;

// Failed login timestamps per email, lower case. In memory only.
const failedAttempts = new Map<string, number[]>();

function tooManyTries(email: string): boolean {
  const now = Date.now();
  const list = (failedAttempts.get(email) || []).filter((t) => now - t < WINDOW_MS);
  failedAttempts.set(email, list);
  return list.length >= MAX_FAILED;
}

function recordFailed(email: string): void {
  const now = Date.now();
  const list = (failedAttempts.get(email) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now);
  failedAttempts.set(email, list);
}

export async function POST(req: Request) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    const body = await readJson(req);
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const wrong = { error: "Wrong email or password." };
    if (!email || !password) return NextResponse.json(wrong, { status: 401 });
    if (tooManyTries(email)) {
      return NextResponse.json({ error: "Too many tries. Wait a bit and try again." }, { status: 429 });
    }
    if (!OFFICE_EMAILS.includes(email)) {
      recordFailed(email);
      return NextResponse.json(wrong, { status: 401 });
    }
    const p = getPool();
    const [rows] = await p.execute(
      "SELECT id, email, password_hash, name, role FROM users WHERE email = ? LIMIT 1",
      [email]
    );
    const list = rows as { id: string; email: string; password_hash: string | null; name: string; role: string }[];
    if (list.length === 0) {
      recordFailed(email);
      return NextResponse.json(wrong, { status: 401 });
    }
    const user = list[0];
    const hash = user.password_hash;
    if (!hash) {
      recordFailed(email);
      return NextResponse.json(wrong, { status: 401 });
    }
    let ok = false;
    try {
      ok = bcrypt.compareSync(password, hash);
    } catch {
      ok = false;
    }
    if (!ok) {
      recordFailed(email);
      return NextResponse.json(wrong, { status: 401 });
    }
    failedAttempts.delete(email);
    const sessionId = randomBytes(32).toString("hex");
    await p.execute(
      "INSERT INTO sessions (id, user_id, email, role, created_at, expires_at) " +
        "VALUES (?, ?, ?, ?, NOW(), DATE_ADD(NOW(), INTERVAL ? DAY))",
      [sessionId, user.id, user.email, user.role, SESSION_DAYS]
    );
    const res = NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name || user.email,
      role: user.role,
    });
    res.cookies.set("anngan_session", sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DAYS * 24 * 60 * 60,
    });
    return res;
  } catch (e) {
    return errorResponse(e);
  }
}
