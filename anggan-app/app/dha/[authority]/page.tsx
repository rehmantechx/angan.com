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
import { DhaCta, DhaMapCard } from "../../../components/DhaGuide";

export const dynamic = "force-static";
export const revalidate = 3600;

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

export default function DhaAuthorityPage({ params }: { params: { authority: string } }) {
  const a = getDhaAuthority(params.authority);
  if (!a) notFound();

  return (
    <div>
      <p className="text-sm">
        <Link href="/dha" className="text-navy font-semibold underline">
          &larr; All DHA cities
        </Link>
      </p>
      <h1 className="text-4xl sm:text-5xl font-black text-black mt-2">{a.name}</h1>
      <p className="text-gray-500 mt-2">{a.tagline}</p>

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
            . Checked 31 Dec 2026.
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
