// Services collection: public list, office create.
// GET /api/services returns every service (public read, same as the
// Firestore rules). POST is office only.
import { NextResponse } from "next/server";
import { getServices, saveService } from "../../../lib/db.mysql";
import { validateOfficeService } from "../../../lib/validation";
import { requireOffice } from "../../../lib/session";
import { dbOr503, errorResponse, readJson, clientIdOrNull } from "../helpers";
import type { Service } from "../../../lib/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    return NextResponse.json(await getServices());
  } catch (e) {
    return errorResponse(e);
  }
}

export async function POST(req: Request) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    const body = await readJson(req);
    const errors = validateOfficeService(body);
    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join(" "), errors }, { status: 400 });
    }
    const id = clientIdOrNull(body.id) || "service-" + Date.now().toString(36);
    const service: Service = {
      id,
      name: String(body.name),
      note: String(body.note),
      page: String(body.page),
      details: typeof body.details === "string" ? body.details : undefined,
      order: typeof body.order === "number" ? body.order : undefined,
    };
    await saveService(service);
    return NextResponse.json(service, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
