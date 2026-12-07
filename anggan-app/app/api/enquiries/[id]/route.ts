// One enquiry: office only. PATCH updates the stage and the next
// step; DELETE removes it.
import { NextResponse } from "next/server";
import { updateEnquiryStage, deleteEnquiry } from "../../../../lib/db.mysql";
import { requireOffice, HttpError } from "../../../../lib/session";
import { dbOr503, errorResponse, readJson } from "../../helpers";
import type { Enquiry } from "../../../../lib/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STAGES: Enquiry["stage"][] = ["New", "Called", "Visit", "Deal Done"];

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    const body = await readJson(req);
    if (!STAGES.includes(body.stage as Enquiry["stage"])) {
      throw new HttpError(400, "stage must be New, Called, Visit or Deal Done.");
    }
    if (typeof body.next !== "string") {
      throw new HttpError(400, "next must be text.");
    }
    await updateEnquiryStage(params.id, body.stage as Enquiry["stage"], body.next);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    await deleteEnquiry(params.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
