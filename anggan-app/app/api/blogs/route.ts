// Blogs collection: public list, office create.
// GET /api/blogs returns every blog post (public read, same as the
// Firestore rules). POST is office only.
import { NextResponse } from "next/server";
import { getBlogs, saveBlog } from "../../../lib/db.mysql";
import { validateOfficeBlog } from "../../../lib/validation";
import { requireOffice } from "../../../lib/session";
import { dbOr503, errorResponse, readJson, clientIdOrNull } from "../helpers";
import type { Blog } from "../../../lib/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    return NextResponse.json(await getBlogs());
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
    const errors = validateOfficeBlog(body);
    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join(" "), errors }, { status: 400 });
    }
    const id = clientIdOrNull(body.id) || "blog-" + Date.now().toString(36);
    const blog: Blog = {
      id,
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
    return NextResponse.json(blog, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
