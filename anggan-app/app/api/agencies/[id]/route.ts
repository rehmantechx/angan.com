// One agency. PUT and DELETE are office only.
import { NextResponse } from "next/server";
import { saveAgency, deleteAgency } from "../../../../lib/db.mysql";
import { validateOfficeAgency } from "../../../../lib/validation";
import { requireOffice } from "../../../../lib/session";
import { dbOr503, errorResponse, readJson } from "../../helpers";
import type { Agency } from "../../../../lib/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    const body = await readJson(req);
    const errors = validateOfficeAgency(body);
    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join(" "), errors }, { status: 400 });
    }
    const agency: Agency = {
      id: params.id,
      name: String(body.name),
      logo: String(body.logo),
      logoUrl: typeof body.logoUrl === "string" ? body.logoUrl : undefined,
      link: typeof body.link === "string" ? body.link : undefined,
      order: typeof body.order === "number" ? body.order : undefined,
    };
    await saveAgency(agency);
    return NextResponse.json(agency);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    await deleteAgency(params.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
