// City page for the visual societies gateway, 7 Dec 2026 (user
// order). One page per city, reached from /societies.
//
// CITY MAPPING FIX 31 Dec 2026 (owner order): every city page now
// shows only its own content. Society guides are filtered by the
// society cities list, so MGH Pakistan shows only under Mangla,
// Kashmir Modern City only under Mirpur, and Bahria Town under
// Lahore and Rawalpindi. Listings come from the live listings
// matched by city, never a hardcoded listing ID, with their real
// status shown. Projects are matched by project city. No fake
// society, no invented listing, no dead link. The name on every
// card is huge bold red capitals as HTML text on the photo, never
// baked into the image. Listing cards also show the real price
// and facts under the photo.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GATEWAY_CITIES } from "../../../../lib/cityGateway";
import { DEFAULT_SOCIETIES, societySlug, LISTINGS, PROJECTS } from "../../../../lib/seed";
import type { Listing, Project } from "../../../../lib/seed";
import { getSiteContent, cityCardSrc, projectCardSrc } from "../../../../lib/siteContent";
import { getListings, getProjects } from "../../../../lib/db";
import { PhotoNameCard } from "../../../../components/PhotoNameCard";
import { StatusBadge } from "../../../../components/StatusBadge";
import { getDhaAuthority } from "../../../../lib/dha";
import { DhaCard } from "../../../../components/DhaCard";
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

  const [content, allListings, allProjects] = await Promise.all([
    getSiteContent().catch(() => null),
    getListings().catch(() => LISTINGS),
    getProjects().catch(() => PROJECTS),
  ]);
  const guides = (content && content.societies.length > 0 ? content.societies : DEFAULT_SOCIETIES).filter(
    (g) => (g.cities || []).includes(city.slug)
  );
  const listings: Listing[] = city.listingCity
    ? allListings.filter(
        (l) => l.city === city.listingCity && l.liveStatus === "live" && l.visible !== false
      )
    : [];
  const projects: Project[] = allProjects.filter((p) => city.projectCities.includes(p.city));
  // DHA ENTRY 1 Jan 2027 (owner order): Browse by city shows the
  // city DHA clearly at the top, same pictorial card as Societies.
  const dhaSlugByCity: Record<string, string> = {
    lahore: "lahore",
    karachi: "karachi",
    islamabad: "islamabad-rawalpindi",
    rawalpindi: "islamabad-rawalpindi",
    multan: "multan",
  };
  const dha = dhaSlugByCity[city.slug] ? getDhaAuthority(dhaSlugByCity[city.slug]) : undefined;

  return (
    <div>
      <p className="text-sm">
        <Link href="/societies" className="text-anngan-dark font-semibold">
          &larr; Discover Popular Locations
        </Link>
      </p>
      <h1 className="text-4xl sm:text-5xl font-black text-black mt-2">{city.name}</h1>
      <p className="text-gray-500 mt-2">Societies, projects and homes in {city.name}</p>

      {dha ? (
        <section aria-label={"DHA in " + city.name}>
          <h2 className="text-2xl font-bold text-navy mt-8">DHA in {city.name}</h2>
          <div className="grid gap-4 sm:gap-6 mt-4 sm:grid-cols-2">
            <DhaCard a={dha} priority />
          </div>
        </section>
      ) : null}

      {guides.length > 0 ? (
        <section aria-label={"Society guides in " + city.name}>
          <h2 className="text-2xl font-bold text-navy mt-8">Society guides</h2>
          <div className="grid gap-4 sm:gap-6 mt-4 sm:grid-cols-2">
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
        </section>
      ) : null}

      {projects.length > 0 ? (
        <section aria-label={"Projects in " + city.name}>
          <h2 className="text-2xl font-bold text-navy mt-8">Projects</h2>
          <div className="grid gap-4 sm:gap-6 mt-4 sm:grid-cols-2">
            {projects.map((p) => (
              <PhotoNameCard
                key={p.id}
                href={"/projects/" + p.id}
                img={projectCardSrc(p)}
                alt={p.name + ", " + p.loc}
                name={p.name}
                nameClass="text-2xl sm:text-3xl"
                badge={<span className="inline-flex gap-1"><StatusBadge status={p.status} />{p.id === "proj-6" ? <span className="inline-flex items-center rounded font-extrabold tracking-wide bg-navy text-white shadow px-2 py-0.5 text-xs">IMPRESSION</span> : null}</span>}
              />
            ))}
          </div>
        </section>
      ) : null}

      {listings.length > 0 ? (
        <section aria-label={"Homes in " + city.name}>
          <h2 className="text-2xl font-bold text-navy mt-8">Homes in {city.name}</h2>
          <div className="grid gap-4 sm:gap-6 mt-4 sm:grid-cols-2">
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
        </section>
      ) : null}

      {guides.length === 0 && projects.length === 0 && listings.length === 0 ? (
        <p className="text-gray-600 mt-8">
          No society, project or home is listed in {city.name} yet. Call the office and we will
          help you.
        </p>
      ) : null}
    </div>
  );
}
