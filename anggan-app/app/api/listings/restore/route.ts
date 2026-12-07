// Restore missing seed listings, by id. Office only. Inserts the
// canonical seed rows for the ids given, so a listing lost from the
// database comes back exactly as the seed defines it.
import { NextResponse } from "next/server";
import { LISTINGS } from "../../../../lib/seed";
import { restoreMissingSeedListings } from "../../../../lib/db.mysql";
import { requireOffice } from "../../../../lib/session";
import { dbOr503, errorResponse, readJson } from "../../helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    const body = await readJson(req);
    const ids = body.ids;
    if (!Array.isArray(ids) || ids.length === 0 || !ids.every((x) => typeof x === "string")) {
      return NextResponse.json({ error: "ids must be a list of listing ids." }, { status: 400 });
    }
    const missing = LISTINGS.filter((l) => ids.includes(l.id));
    const message = await restoreMissingSeedListings(missing);
    return NextResponse.json({ message });
  } catch (e) {
    return errorResponse(e);
  }
}
