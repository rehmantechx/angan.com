// Seed status: true when the settings row exists or any table has
// rows. The dashboard hides its seed button once this is true.
import { NextResponse } from "next/server";
import { isMysqlSeeded } from "../../../lib/db.mysql";
import { dbOr503, errorResponse } from "../helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    return NextResponse.json({ seeded: await isMysqlSeeded() });
  } catch (e) {
    return errorResponse(e);
  }
}
