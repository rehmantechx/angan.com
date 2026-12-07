// One listing, by id or URL slug. GET is public for live,
// visible listings; the office sees every listing. PUT and DELETE
// are office only.
import { NextResponse } from "next/server";
import { resolveListing, saveListing, deleteListing } from "../../../../lib/db.mysql";
import { validateOfficeListing } from "../../../../lib/validation";
import { getSessionUser, requireOffice } from "../../../../lib/session";
import { dbOr503, errorResponse, readJson } from "../../helpers";
import type { Listing } from "../../../../lib/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    const row = await resolveListing(params.id);
    if (!row) return NextResponse.json({ error: "Listing not found." }, { status: 404 });
    const session = await getSessionUser();
    if (!session && (row.liveStatus !== "live" || row.visible === false)) {
      return NextResponse.json({ error: "Listing not found." }, { status: 404 });
    }
    return NextResponse.json(row);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    const session = await requireOffice();
    const body = await readJson(req);
    const errors = validateOfficeListing(body);
    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join(" "), errors }, { status: 400 });
    }
    const listing: Listing = {
      id: params.id,
      title: String(body.title),
      price: String(body.price),
      n: Number(body.n),
      beds: Number(body.beds),
      baths: Number(body.baths),
      size: String(body.size),
      city: String(body.city),
      loc: String(body.loc),
      type: String(body.type),
      status: body.status as Listing["status"],
      img: String(body.img),
      photos: Array.isArray(body.photos) ? (body.photos as string[]) : undefined,
      badge: String(body.badge ?? ""),
      url: String(body.url ?? ""),
      liveStatus: (body.liveStatus as Listing["liveStatus"]) || "pending",
      visible: body.visible !== false,
      createdAt:
        typeof body.createdAt === "string" && body.createdAt
          ? String(body.createdAt)
          : new Date().toISOString().slice(0, 10),
      submittedBy: typeof body.submittedBy === "string" ? body.submittedBy : session.email,
      metaTitle: typeof body.metaTitle === "string" ? body.metaTitle : undefined,
      metaDescription: typeof body.metaDescription === "string" ? body.metaDescription : undefined,
      slug: typeof body.slug === "string" && body.slug ? body.slug : undefined,
    };
    await saveListing(listing);
    return NextResponse.json(listing);
  } catch (e) {
    return errorResponse(e);
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    await requireOffice();
    await deleteListing(params.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return errorResponse(e);
  }
}
