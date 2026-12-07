// City page for the visual societies gateway, 7 Dec 2026 (user
// order). One page per city, reached from /societies:
//  - Lahore: the 6 real society guides as photo cards, each linking
//    to its researched guide page (/societies/[slug]). The guide
//    detail pages are untouched.
//  - Islamabad, Karachi, Multan: the one real listing in that city
//    as a photo card linking to its property page. No fake society,
//    no invented data, no dead link.
// The name on every card is huge bold red capitals as HTML text on
// the photo, never baked into the image. Listing cards also show
// the real price and facts under the photo.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GATEWAY_CITIES } from "../../../../lib/cityGateway";
import { DEFAULT_SOCIETIES, societySlug, LISTINGS } from "../../../../lib/seed";
import type { Listing } from "../../../../lib/seed";
import { getSiteContent, cityCardSrc } from "../../../../lib/siteContent";
import { getListings } from "../../../../lib/db";
import { PhotoNameCard } from "../../../../components/PhotoNameCard";
import { StatusBadge } from "../../../../components/StatusBadge";
import { formatPrice } from "../../../../lib/formatPrice";

// CACHING 7 Dec 2026 (user order: site must be live and fast, full
// autonomy): this public page is cached for 60 seconds (ISR), so the
// free Firebase plan is not read on every visit. An office change can
// take up to 60 seconds to show here. This page already prerenders
// statically (generateStaticParams); revalidate makes it re-check
// Firestore at most once a minute.
export const dynamic = "force-static";
export const revalidate = 60;

export function generateStaticParams() {
  return GATEWAY_CITIES.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: { params: { city: string } }): Promise<Metadata> {
  const city = GATEWAY_CITIES.find((c) => c.slug === params.city);
  if (!city) return { title: "City not found | Anngan" };
  return { title: city.name + " | Societies Guide | Anngan" };
}

export default async function CityPage({ params }: { params: { city: string } }) {
  const city = GATEWAY_CITIES.find((c) => c.slug === params.city);
  if (!city) notFound();

  // Lahore shows the society guides; the other cities show their
  // real listings. Both resolve from the live data first, falling
  // back to the seed, the same way the guide pages do.
  if (city.slug === "lahore") {
    const content = await getSiteContent().catch(() => null);
    const guides = content && content.societies.length > 0 ? content.societies : DEFAULT_SOCIETIES;
    return (
      <div>
        <p className="text-sm">
          <Link href="/societies" className="text-anngan-dark font-semibold">
            &larr; Discover Popular Locations
          </Link>
        </p>
        <h1 className="text-4xl sm:text-5xl font-black text-black mt-2">Lahore</h1>
        <p className="text-gray-500 mt-2">Society guides</p>
        <div className="grid gap-4 sm:gap-6 mt-6 sm:grid-cols-2">
          {guides.map((g, i) => (
            <PhotoNameCard
              key={g.name}
              href={"/societies/" + societySlug(g.name)}
              img={cityCardSrc(g.img)}
              alt={g.caption}
              name={g.name}
              nameClass="text-2xl sm:text-3xl"
              badge={<StatusBadge status={g.status} />}
              priority={i < 2}
            />
          ))}
        </div>
      </div>
    );
  }

  const allListings = await getListings().catch(() => LISTINGS);
  const listings: Listing[] = [];
  for (const id of city.listingIds || []) {
    const l = allListings.find((x) => x.id === id);
    if (l) listings.push(l);
  }
  return (
    <div>
      <p className="text-sm">
        <Link href="/societies" className="text-anngan-dark font-semibold">
          &larr; Discover Popular Locations
        </Link>
      </p>
      <h1 className="text-4xl sm:text-5xl font-black text-black mt-2">{city.name}</h1>
      <p className="text-gray-500 mt-2">Homes in {city.name}</p>
      <div className="grid gap-4 sm:gap-6 mt-6 sm:grid-cols-2">
        {listings.map((l) => {
          const price = formatPrice(l.n, l.status) + (l.price.includes("per month") ? " / mo" : "");
          // Listing status is "Sold out" (lowercase o), unlike the
          // society/project "Sold Out", so StatusBadge would render
          // nothing; use the listing pill the guide pages use.
          const soldOutPill =
            l.status === "Sold out" ? (
              <span className="inline-flex items-center rounded font-extrabold tracking-wide bg-[#DD3333] text-white shadow px-2 py-0.5 text-xs">
                SOLD OUT
              </span>
            ) : null;
          return (
            <PhotoNameCard
              key={l.id}
              href={"/properties/" + l.id}
              img={l.img.startsWith("http") ? l.img : "/img/" + l.img}
              alt={l.title}
              name={l.loc}
              nameClass="text-2xl sm:text-3xl"
              badge={soldOutPill}
              priority
            >
              <div className="p-4 flex flex-col gap-1">
                <p className="font-bold text-navy text-lg leading-snug">{price}</p>
                <p className="text-sm text-gray-600">
                  {l.beds} bed &middot; {l.baths} bath &middot; {l.size} &middot; {l.type}
                </p>
                <p className="text-sm text-gray-600">{l.title}</p>
              </div>
            </PhotoNameCard>
          );
        })}
      </div>
    </div>
  );
}
