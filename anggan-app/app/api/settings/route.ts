// Office settings: public read, office write.
// GET /api/settings returns the office settings (seed defaults
// merged under the stored row). PUT saves them, office only.
import { NextResponse } from "next/server";
import { getSettings, saveSettings } from "../../../lib/db.mysql";
import { SETTINGS } from "../../../lib/seed";
import type { OfficeSettings } from "../../../lib/seed";
import { requireOffice } from "../../../lib/session";
import { dbOr503, errorResponse, readJson } from "../helpers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    return NextResponse.json(await getSettings());
  } catch (e) {
    return errorResponse(e);
  }
}

export async function PUT(req: Request) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    const body = await readJson(req);
    const current = await getSettings();
    // Only known settings fields are stored; anything else in the
    // body is dropped, so a stray field can never pollute the row.
    const next: OfficeSettings = { ...current };
    for (const k of Object.keys(SETTINGS) as (keyof OfficeSettings)[]) {
      if (k in body) (next as Record<string, unknown>)[k] = body[k];
    }
    if (typeof next.phone !== "string" || !next.phone.trim()) {
      return NextResponse.json({ error: "phone must be text." }, { status: 400 });
    }
    if (typeof next.email !== "string" || !next.email.trim()) {
      return NextResponse.json({ error: "email must be text." }, { status: 400 });
    }
    await saveSettings(next);
    return NextResponse.json(next);
  } catch (e) {
    return errorResponse(e);
  }
}
