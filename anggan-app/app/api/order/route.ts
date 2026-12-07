// Reorder projects, agencies or services. Office only.
// POST /api/order { kind: "projects" | "agencies" | "services",
// orderedIds: string[] } writes order = position per id.
import { NextResponse } from "next/server";
import { saveOrder } from "../../../lib/db.mysql";
import { requireOffice, HttpError } from "../../../lib/session";
import { dbOr503, errorResponse, readJson } from "../helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const KINDS = ["projects", "agencies", "services"] as const;

export async function POST(req: Request) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    const body = await readJson(req);
    if (!KINDS.includes(body.kind as (typeof KINDS)[number])) {
      throw new HttpError(400, "kind must be projects, agencies or services.");
    }
    if (!Array.isArray(body.orderedIds) || !body.orderedIds.every((x) => typeof x === "string")) {
      throw new HttpError(400, "orderedIds must be a list of ids.");
    }
    await saveOrder(body.kind as (typeof KINDS)[number], body.orderedIds as string[]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
