// One project, by id or URL slug. GET is public. PUT and DELETE
// are office only.
import { NextResponse } from "next/server";
import { resolveProject, saveProject, deleteProject } from "../../../../lib/db.mysql";
import { validateOfficeProject } from "../../../../lib/validation";
import { requireOffice } from "../../../../lib/session";
import { dbOr503, errorResponse, readJson } from "../../helpers";
import type { Project } from "../../../../lib/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    const row = await resolveProject(params.id);
    if (!row) return NextResponse.json({ error: "Project not found." }, { status: 404 });
    return NextResponse.json(row);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    const body = await readJson(req);
    const errors = validateOfficeProject(body);
    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join(" "), errors }, { status: 400 });
    }
    const project: Project = {
      id: params.id,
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
    return NextResponse.json(project);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    await deleteProject(params.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
