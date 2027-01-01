// DHA authority page, added 31 Dec 2026 on the owner order.
// One page per verified authority: short facts, phase and sector
// names with unconfirmed items labelled, official maps or official
// viewer links, source attribution, call and WhatsApp CTA. No
// prices, no availability claims, no invented plots.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DHA_AUTHORITIES, getDhaAuthority } from "../../../lib/dha";
import { Reveal } from "../../../components/Reveal";
import { DhaCta, DhaMapCard, DHA_OFFICE_PHONE, DHA_TEL_HREF } from "../../../components/DhaGuide";
import { LISTINGS } from "../../../lib/seed";
import type { Listing } from "../../../lib/seed";
import { getListings } from "../../../lib/db";
import { PhotoNameCard } from "../../../components/PhotoNameCard";
import { formatPrice } from "../../../lib/formatPrice";

export const dynamic = "force-static";
export const revalidate = 60;

export function generateStaticParams() {
  return DHA_AUTHORITIES.map((a) => ({ authority: a.slug }));
}

export function generateMetadata({ params }: { params: { authority: string } }): Metadata {
  const a = getDhaAuthority(params.authority);
  if (!a) return {};
  return {
    title: `${a.name} Phases, Sectors and Official Maps | Anngan`,
    description: `${a.tagline} Call +92 3008523399 for today's availability.`,
    alternates: { canonical: `https://anngan.com/dha/${a.slug}` },
  };
}

export default async function DhaAuthorityPage({ params }: { params: { authority: string } }) {
  const a = getDhaAuthority(params.authority);
  if (!a) notFound();

  // REAL LISTINGS 1 Jan 2027 (owner order): only listings already
  // on Anngan, matched by city and DHA in the location or title.
  // Today that is DHA Lahore only. Every other authority shows an
  // honest no-listings box with the office number. No dummy or
  // invented Sold Out properties, ever.
  const allListings = await getListings().catch(() => LISTINGS);
  const listings: Listing[] = allListings.filter(
    (l) =>
      l.city === a.city &&
      l.liveStatus === "live" &&
      l.visible !== false &&
      /dha|defence/i.test(l.loc + " " + l.title)
  );

  return (
    <div>
      <p className="text-sm">
        <Link href="/dha" className="text-navy font-semibold underline">
          &larr; All DHA cities
        </Link>
      </p>
      <div className="mt-2 flex items-start gap-4">
        {a.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={a.logo.src}
            alt={a.name + " official logo"}
            width={a.logo.w}
            height={a.logo.h}
            className="h-16 sm:h-20 w-auto max-w-[120px] shrink-0 object-contain"
          />
        ) : null}
        <div className="min-w-0">
          <h1 className="text-4xl sm:text-5xl font-black text-black">{a.name}</h1>
          <p className="text-gray-500 mt-2">{a.tagline}</p>
        </div>
      </div>
      <p className="text-xs text-gray-500 mt-2">
        {a.logo ? (
          <>
            Logo: {a.name}, from the{" "}
            <a href={a.sourceUrl} target="_blank" rel="noopener" className="underline">
              {a.sourceName}
            </a>
            , shown for identification only. Anngan is not endorsed by {a.name}.
          </>
        ) : (
          <>
            Official logo not shown: the {a.sourceName} blocked our fetch on 1 Jan 2027, so no
            unofficial copy is used. See the{" "}
            <a href={a.sourceUrl} target="_blank" rel="noopener" className="underline">
              {a.sourceName}
            </a>
            .
          </>
        )}
      </p>

      {a.photo ? (
        <Reveal>
          <figure className="mt-5">
            <Image
              src={a.photo.src}
              alt={a.photo.alt}
              width={a.photo.w}
              height={a.photo.h}
              className="w-full max-h-[420px] object-cover rounded-lg"
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
            />
            <figcaption className="text-xs text-gray-500 mt-1">
              {a.photo.alt}.{" "}
              <a href={a.photo.creditHref} target="_blank" rel="noopener" className="underline">
                {a.photo.credit}
              </a>
            </figcaption>
          </figure>
        </Reveal>
      ) : null}

      {a.warning ? (
        <div className="mt-5 rounded-lg border-2 border-anngan bg-red-50 p-4">
          <p className="font-semibold text-annganDark">{a.warning}</p>
        </div>
      ) : null}

      <Reveal>
        <section className="mt-6">
          <h2 className="text-2xl font-bold text-navy">Good to know</h2>
          <ul className="mt-2 space-y-1.5 text-gray-700">
            {a.facts.map((f) => (
              <li key={f} className="flex gap-2">
                <span aria-hidden="true" className="text-anngan font-black">&bull;</span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-gray-500 mt-2">
            Source:{" "}
            <a href={a.sourceUrl} target="_blank" rel="noopener" className="underline">
              {a.sourceName}
            </a>
            . Checked 31 Dec 2026, updated 1 Jan 2027.
          </p>
        </section>
      </Reveal>

      <Reveal>
        <section className="mt-6">
          <h2 className="text-2xl font-bold text-navy">Phases and sectors</h2>
          <div className="flex flex-wrap gap-2 mt-3">
            {a.phases.map((p) => (
              <span
                key={p.name}
                className={
                  p.unconfirmed
                    ? "rounded-full border-2 border-dashed border-gray-400 bg-gray-50 px-3 py-1.5 text-sm text-gray-600"
                    : "rounded-full bg-navy px-3 py-1.5 text-sm font-semibold text-white"
                }
              >
                {p.name}
                {p.unconfirmed ? " (unconfirmed)" : ""}
              </span>
            ))}
          </div>
          {a.phases.filter((p) => p.note).length > 0 ? (
            <ul className="mt-3 space-y-1 text-sm text-gray-600">
              {a.phases
                .filter((p) => p.note)
                .map((p) => (
                  <li key={p.name}>
                    <strong className="text-navy">{p.name}:</strong> {p.note}
                  </li>
                ))}
            </ul>
          ) : null}
        </section>
      </Reveal>

      <section className="mt-8">
        <h2 className="text-2xl font-bold text-navy">Official maps</h2>
        <p className="text-gray-600 text-sm mt-1">{a.mapsNote}</p>
        {a.maps.length > 0 ? (
          <div className="grid gap-4 mt-4 sm:grid-cols-2 lg:grid-cols-3">
            {a.maps.map((m) => (
              <DhaMapCard key={m.src} authority={a} map={m} />
            ))}
          </div>
        ) : null}
        {a.viewerLinks ? (
          <div className="flex flex-wrap gap-2 mt-4">
            {a.viewerLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noopener"
                className="btn btn-outline-navy text-sm"
              >
                {l.label} map
              </a>
            ))}
          </div>
        ) : null}
        {a.maps.length === 0 && !a.viewerLinks ? (
          <p className="mt-3">
            <a href={a.sourceUrl} target="_blank" rel="noopener" className="btn btn-red">
              Open {a.sourceName}
            </a>
          </p>
        ) : null}
      </section>

      {a.gallery && a.gallery.length > 0 ? (
        <section className="mt-8" aria-label={a.name + " photos"}>
          <h2 className="text-2xl font-bold text-navy">Photos</h2>
          <p className="text-gray-600 text-sm mt-1">
            Real photos only, each credited. City landmark photos are labelled as city photos,
            not as {a.name} itself.
          </p>
          <div className="grid gap-4 mt-4 sm:grid-cols-2 lg:grid-cols-3">
            {a.gallery.map((g) => (
              <figure key={g.src} className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
                <Image
                  src={g.src}
                  alt={g.alt}
                  width={g.w}
                  height={g.h}
                  loading="lazy"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="w-full aspect-[3/2] object-cover"
                />
                <figcaption className="p-3 text-xs text-gray-500">
                  {g.alt}.{" "}
                  <a href={g.creditHref} target="_blank" rel="noopener" className="underline">
                    {g.credit}
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <section className="mt-8" aria-label={a.name + " listings on Anngan"}>
        <h2 className="text-2xl font-bold text-navy">{a.name} listings on Anngan</h2>
        {listings.length > 0 ? (
          <>
            <p className="text-gray-600 text-sm mt-1">
              {listings.length} real {listings.length === 1 ? "listing" : "listings"} already on
              Anngan, with the real status on each card. Call {DHA_OFFICE_PHONE} for today&apos;s
              availability.
            </p>
            <div className="grid gap-4 sm:gap-6 mt-4 sm:grid-cols-2">
              {listings.map((l) => {
                const price = formatPrice(l.n, l.status) + (l.price.includes("per month") ? " / mo" : "");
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
          </>
        ) : (
          <div className="mt-4 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <p className="font-bold text-navy">No {a.name} listings on Anngan yet.</p>
            <p className="text-gray-600 text-sm mt-1">
              We do not invent listings. Call the office on {DHA_OFFICE_PHONE} and we will tell
              you honestly what is available in {a.name} today.
            </p>
            <a href={DHA_TEL_HREF} className="btn btn-navy mt-3">
              Call {DHA_OFFICE_PHONE}
            </a>
          </div>
        )}
      </section>

      {a.guideHref ? (
        <Reveal>
          <div className="mt-6 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
            <p className="font-bold text-navy text-lg">DHA Lahore society guide</p>
            <p className="text-gray-600 text-sm mt-1">
              Blocks, plot sizes and our current DHA Lahore listings, sold out or live, are on the guide page.
            </p>
            <Link href={a.guideHref} className="btn btn-red mt-3">
              Read the DHA Lahore guide
            </Link>
          </div>
        </Reveal>
      ) : null}

      <DhaCta place={a.name} />
    </div>
  );
}
