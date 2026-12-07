// Listings collection: public list and public create, office list.
// GET /api/listings?status=live (default) returns live, visible
// listings. ?status=all returns every listing, but only to a valid
// office session; without one it returns the live list, same as
// the public site. POST creates a listing: a public create must
// pass validatePublicListing (exactly the 18 fields), an office
// session may also set metaTitle, metaDescription and slug.
import { NextResponse } from "next/server";
import {
  getListings,
  getPublicListings,
  getListingById,
  saveListing,
} from "../../../lib/db.mysql";
import { validatePublicListing, validateOfficeListing } from "../../../lib/validation";
import { getSessionUser } from "../../../lib/session";
import { dbOr503, errorResponse, readJson, newListingId, clientIdOrNull } from "../helpers";
import type { Listing } from "../../../lib/seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    const status = new URL(req.url).searchParams.get("status") || "live";
    if (status === "all") {
      const session = await getSessionUser();
      if (!session) return NextResponse.json(await getPublicListings());
      return NextResponse.json(await getListings());
    }
    return NextResponse.json(await getPublicListings());
  } catch (e) {
    return errorResponse(e);
  }
}

export async function POST(req: Request) {
  const notConfigured = dbOr503();
  if (notConfigured) return notConfigured;
  try {
    const body = await readJson(req);
    const session = await getSessionUser();
    const isOffice = Boolean(session && session.role !== "View only");
    if (isOffice && session) {
      const errors = validateOfficeListing(body);
      if (errors.length > 0) {
        return NextResponse.json({ error: errors.join(" "), errors }, { status: 400 });
      }
      const id = clientIdOrNull(body.id) || newListingId(String(body.title || "listing"));
      const listing: Listing = {
        id,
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
        submittedBy: session.email,
        metaTitle: typeof body.metaTitle === "string" ? body.metaTitle : undefined,
        metaDescription: typeof body.metaDescription === "string" ? body.metaDescription : undefined,
        slug: typeof body.slug === "string" && body.slug ? body.slug : undefined,
      };
      await saveListing(listing);
      return NextResponse.json(listing, { status: 201 });
    }
    // Public create. submittedBy is set from the session email when
    // the caller has one, otherwise it must be a valid email in the
    // body (checked by validatePublicListing).
    const withSubmitter = { ...body };
    if (session) withSubmitter.submittedBy = session.email;
    const errors = validatePublicListing(withSubmitter, session ? session.email : null);
    if (errors.length > 0) {
      return NextResponse.json({ error: errors.join(" "), errors }, { status: 400 });
    }
    const id = clientIdOrNull(body.id) || newListingId(String(body.title));
    const existing = await getListingById(id);
    if (existing) {
      return NextResponse.json({ error: "A listing with that id already exists. Please send it again." }, { status: 409 });
    }
    const listing: Listing = {
      id,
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
      photos: body.photos as string[],
      badge: "Pending approval",
      url: "",
      liveStatus: "pending",
      visible: true,
      createdAt: String(body.createdAt),
      submittedBy: String(withSubmitter.submittedBy),
    };
    await saveListing(listing);
    return NextResponse.json(listing, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
