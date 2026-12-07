// Listing detail page, server component (SEO 27 Nov 2026): the
// interactive body lives in PropertyDetail.tsx, so this page can
// carry generateMetadata. The Meta Title and Meta Description saved
// in /admin win when they are set; otherwise the page uses the
// listing title and normal text. A saved URL slug resolves here too,
// and the old id address keeps working.
import type { Metadata } from "next";
import { cache } from "react";
import { resolveListing, getSettings } from "../../../lib/db";
import { formatPrice } from "../../../lib/formatPrice";
import { PropertyDetail } from "./PropertyDetail";
import { SETTINGS } from "../../../lib/seed";

// CACHING 7 Dec 2026 (user order: site must be live and fast, full
// autonomy): this public page is cached for 60 seconds (ISR), so the
// free Firebase plan is not read on every visit. An office change can
// take up to 60 seconds to show here. The root layout is force-dynamic,
// so this page opts back into static with force-static.
export const dynamic = "force-static";
export const revalidate = 60;

// SPEED 7 Dec 2026: this page resolved the same listing twice per
// request, once for the head (generateMetadata) and once for the
// body, and each resolve is a Firestore document read. React cache()
// answers the second call from the first call's promise, inside one
// request only, so a property page now costs one Firestore read
// instead of two. Nothing is kept between requests, so an office
// edit still shows on the very next load, exactly as before.
// (Same pattern as the project page, 30 Nov 2026.)
const getListing = cache((id: string) => resolveListing(id));

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const l = await getListing(params.id).catch(() => null);
  if (!l || l.liveStatus !== "live" || l.visible === false) {
    return { title: "Property not found | Anngan" };
  }
  const title = (l.metaTitle || "").trim() || l.title + " | Anngan";
  const description =
    (l.metaDescription || "").trim() ||
    l.title + ", " + l.loc + ", " + l.city + ". " + formatPrice(l.n, l.status) + ". Call Anngan on +92 3008523399.";
  return { title, description };
}

export default async function PropertyPage({ params }: { params: { id: string } }) {
  // First-paint fix 7 Dec 2026: resolve the listing here on the
  // server and hand it to the body as its starting data, so first
  // paint already shows the title, price, photos and facts instead
  // of a blank "Loading property..." until the client-side lookup
  // lands. When the resolve fails or finds nothing, the body falls
  // back to the seed plus its own client-side lookup, exactly as
  // before. (Same pattern as the project page, 30 Nov 2026.)
  // Follow-up 7 Dec 2026: resolve the office settings here too and
  // hand them to the body as its starting settings, so the Call and
  // WhatsApp buttons show the live office phone on first paint
  // instead of the seed phone until the client-side settings fetch
  // lands. (Same root cause and same fix as the contact page,
  // 860b030.) If the read fails, the body falls back to the seed
  // settings, exactly as before.
  const [l, settings] = await Promise.all([
    getListing(params.id).catch(() => null),
    getSettings().catch(() => SETTINGS),
  ]);
  return <PropertyDetail id={params.id} initialListing={l ?? undefined} initialSettings={settings} />;
}
