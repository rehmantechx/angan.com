// One service. PUT and DELETE are office only.
import { NextResponse } from "next/server";
import { saveService, deleteService } from "../../../../lib/db.mysql";
import { validateOfficeService } from "../../../../lib/validation";
import { requireOffice } from "../../../../lib/session";
import { dbOr503, errorResponse, readJson } from "../../helpers";
import type { Service } from "../../../../lib/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    const body = await readJson(req);
    const errors = validateOfficeService(body);
    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join(" "), errors }, { status: 400 });
    }
    const service: Service = {
      id: params.id,
      name: String(body.name),
      note: String(body.note),
      page: String(body.page),
      details: typeof body.details === "string" ? body.details : undefined,
      order: typeof body.order === "number" ? body.order : undefined,
    };
    await saveService(service);
    return NextResponse.json(service);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    await deleteService(params.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
