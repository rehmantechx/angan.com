// Enquiries collection: office list, public create.
// GET /api/enquiries is office only. POST is public and must pass
// validatePublicEnquiry (exactly the 7 fields the website form
// writes).
import { NextResponse } from "next/server";
import { getEnquiries, addEnquiry } from "../../../lib/db.mysql";
import { validatePublicEnquiry } from "../../../lib/validation";
import { requireOffice } from "../../../lib/session";
import { dbOr503, errorResponse, readJson } from "../helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    return NextResponse.json(await getEnquiries());
  } catch (e) {
    return errorResponse(e);
  }
}

export async function POST(req: Request) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    const body = await readJson(req);
    const errors = validatePublicEnquiry(body);
    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join(" "), errors }, { status: 400 });
    }
    const created = await addEnquiry({
      name: String(body.name),
      phone: String(body.phone),
      asked: String(body.asked),
      how: String(body.how),
      next: String(body.next),
    });
    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
