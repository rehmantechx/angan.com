// Office users: office only. GET lists the staff; the owner
// (Full access) changes roles with PATCH.
import { NextResponse } from "next/server";
import { getOfficeUsers, updateOfficeUserRole } from "../../../lib/db.mysql";
import { requireOffice } from "../../../lib/session";
import { dbOr503, errorResponse, readJson } from "../helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    return NextResponse.json(await getOfficeUsers());
  } catch (e) {
    return errorResponse(e);
  }
}
