// Projects collection: public list, office create.
// GET /api/projects returns every project (public read, same as
// the Firestore rules). POST is office only.
import { NextResponse } from "next/server";
import { getProjects, saveProject } from "../../../lib/db.mysql";
import { validateOfficeProject } from "../../../lib/validation";
import { requireOffice } from "../../../lib/session";
import { dbOr503, errorResponse, readJson, clientIdOrNull } from "../helpers";
import type { Project } from "../../../lib/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    return NextResponse.json(await getProjects());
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
    const errors = validateOfficeProject(body);
    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join(" "), errors }, { status: 400 });
    }
    const id = clientIdOrNull(body.id) || "proj-" + Date.now().toString(36);
    const project: Project = {
      id,
      name: String(body.name),
      loc: String(body.loc),
      city: String(body.city),
      page: String(body.page),
      img: String(body.img ?? ""),
      note: String(body.note),
      cardImg: typeof body.cardImg === "string" ? body.cardImg : undefined,
      status: (body.status as Project["status"]) || undefined,
      details: typeof body.details === "string" ? body.details : undefined,
      order: typeof body.order === "number" ? body.order : undefined,
      metaTitle: typeof body.metaTitle === "string" ? body.metaTitle : undefined,
      metaDescription: typeof body.metaDescription === "string" ? body.metaDescription : undefined,
      slug: typeof body.slug === "string" && body.slug ? body.slug : undefined,
    };
    await saveProject(project);
    return NextResponse.json(project, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
