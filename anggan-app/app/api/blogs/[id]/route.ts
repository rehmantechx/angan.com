// One blog post, by id or URL slug. GET is public. PUT and DELETE
// are office only.
import { NextResponse } from "next/server";
import { resolveBlog, saveBlog, deleteBlog } from "../../../../lib/db.mysql";
import { validateOfficeBlog } from "../../../../lib/validation";
import { requireOffice } from "../../../../lib/session";
import { dbOr503, errorResponse, readJson } from "../../helpers";
import type { Blog } from "../../../../lib/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    const row = await resolveBlog(params.id);
    if (!row) return NextResponse.json({ error: "Blog post not found." }, { status: 404 });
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
    const errors = validateOfficeBlog(body);
    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join(" "), errors }, { status: 400 });
    }
    const blog: Blog = {
      id: params.id,
      date: String(body.date),
      title: String(body.title),
      url: String(body.url),
      coverImg: typeof body.coverImg === "string" ? body.coverImg : undefined,
      body: typeof body.body === "string" ? body.body : undefined,
      metaTitle: typeof body.metaTitle === "string" ? body.metaTitle : undefined,
      metaDescription: typeof body.metaDescription === "string" ? body.metaDescription : undefined,
      slug: typeof body.slug === "string" && body.slug ? body.slug : undefined,
    };
    await saveBlog(blog);
    return NextResponse.json(blog);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    await deleteBlog(params.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
