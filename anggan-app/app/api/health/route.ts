// Health check: reports whether MySQL is configured on this
// server. No secrets, no row counts, safe to call from anywhere.
// The browser wrapper uses it to learn whether the /api routes
// serve MySQL data or answer 503.
import { NextResponse } from "next/server";
import { mysqlOn } from "../../../lib/db.mysql";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ mysql: mysqlOn() });
}
