// Shared helpers for the /api routes. Server only.
// Every route returns 503 {error: "Database not configured"} when
// MySQL is not configured, so the browser wrapper falls back to the
// Firestore layer. Errors never leak stack traces or SQL text to
// the client: a known error keeps its short message, anything else
// becomes one plain sentence.
import { NextResponse } from "next/server";
import { mysqlOn } from "../../lib/db.mysql";
import { HttpError } from "../../lib/session";

export const DB_NOT_CONFIGURED = { error: "Database not configured" };

export function dbOr503(): NextResponse | null {
  if (!mysqlOn()) return NextResponse.json(DB_NOT_CONFIGURED, { status: 503 });
  return null;
}

export function errorResponse(e: unknown): NextResponse {
  if (e instanceof HttpError) {
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
  const err = e as { code?: string; message?: string };
  if (err && err.code === "ER_DUP_ENTRY") {
    return NextResponse.json(
      { error: "That URL slug is already used by another record. Pick a different URL slug." },
      { status: 409 }
    );
  }
  if (err && typeof err.message === "string" && err.message.startsWith("Slug '")) {
    return NextResponse.json({ error: err.message }, { status: 409 });
  }
  console.error("API error:", err && err.message ? err.message : e);
  return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new HttpError(400, "Request body must be valid JSON.");
  }
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Request body must be an object.");
  }
  return body as Record<string, unknown>;
}

// A new document id from a title, unique enough for a public create.
// The client also sends its own id ("user-" + timestamp); the route
// uses it when it is a plain safe string, and generates one when it
// is missing.
export function newListingId(title: string): string {
  const slug = (title || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return (slug || "listing") + "-" + Date.now().toString(36);
}

const ID_OK = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;

export function clientIdOrNull(v: unknown): string | null {
  return typeof v === "string" && ID_OK.test(v) ? v : null;
}
