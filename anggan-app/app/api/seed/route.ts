// Seed upload: office only. Re-inserts any seed rows that are
// missing from MySQL, from the canonical seed constants. Rows the
// database already has are left alone, so an office edit is never
// overwritten by a re-seed.
import { NextResponse } from "next/server";
import { seedFirestore } from "../../../lib/db.mysql";
import { requireOffice } from "../../../lib/session";
import { dbOr503, errorResponse } from "../helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    const message = await seedFirestore();
    return NextResponse.json({ message });
  } catch (e) {
    return errorResponse(e);
  }
}
