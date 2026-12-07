// Agencies collection: public list, office create.
// GET /api/agencies returns every agency (public read, same as the
// Firestore rules). POST is office only.
import { NextResponse } from "next/server";
import { getAgencies, saveAgency } from "../../../lib/db.mysql";
import { validateOfficeAgency } from "../../../lib/validation";
import { requireOffice } from "../../../lib/session";
import { dbOr503, errorResponse, readJson, clientIdOrNull } from "../helpers";
import type { Agency } from "../../../lib/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    return NextResponse.json(await getAgencies());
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
    const errors = validateOfficeAgency(body);
    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join(" "), errors }, { status: 400 });
    }
    const id = clientIdOrNull(body.id) || "agency-" + Date.now().toString(36);
    const agency: Agency = {
      id,
      name: String(body.name),
      logo: String(body.logo),
      logoUrl: typeof body.logoUrl === "string" ? body.logoUrl : undefined,
      link: typeof body.link === "string" ? body.link : undefined,
      order: typeof body.order === "number" ? body.order : undefined,
    };
    await saveAgency(agency);
    return NextResponse.json(agency, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
