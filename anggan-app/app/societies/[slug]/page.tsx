// Society guide page, 4 Dec 2026 (user order): a proper guide, not
// a redirect to listings. Shows the society photo, name, status
// badge, the guide text (the society note, which the office can
// expand in /admin, Societies), and the office contact. The society
// is resolved from the live site content first, falling back to the
// seed, so an office edit shows here. The address comes from the
// society name (societySlug), the same function the /societies cards
// use, so the card link and this page can never disagree.
// 5 Dec 2026: proper guide sections (lib/societyGuides.ts), the real
// listings in this society, and the linked project card. Listings
// resolve from the live listings the same server-side way the home
// page does, then filter to the exact listing IDs in the guide
// content. No guide entry means no extra sections, the page still
// renders.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FadeImage } from "../../../components/FadeImage";
import { StatusBadge } from "../../../components/StatusBadge";
import { DEFAULT_SOCIETIES, societySlug, LISTINGS, PROJECTS } from "../../../lib/seed";
import type { Listing } from "../../../lib/seed";
import { getSiteContent, cityCardSrc } from "../../../lib/siteContent";
import { getSettings, getListings, getProjects } from "../../../lib/db";
import { SETTINGS } from "../../../lib/seed";
import { Reveal } from "../../../components/Reveal";
import { getSocietyGuide, MGH_LAND_COST_RATES, MGH_LAND_COST_LINE } from "../../../lib/societyGuides";
import { formatPrice } from "../../../lib/formatPrice";
import { BedIcon, BathIcon, SizeIcon, HomeIcon } from "../../../lib/icons";

// CACHING 7 Dec 2026 (user order: site must be live and fast, full
// autonomy): this public page is cached for 60 seconds (ISR), so the
// free Firebase plan is not read on every visit. An office change can
// take up to 60 seconds to show here. The root layout is force-dynamic,
// so this page opts back into static with force-static.
export const dynamic = "force-static";
export const revalidate = 60;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const content = await getSiteContent().catch(() => null);
  const guides = content && content.societies.length > 0 ? content.societies : DEFAULT_SOCIETIES;
  const g = guides.find((x) => societySlug(x.name) === params.slug);
  if (!g) return { title: "Society not found | Anngan" };
  return { title: g.name + " | Anngan" };
}

// Small listing card for a guide page: photo, price, title, beds /
// baths / size / type, and a Details link. Same price format and
// status pill as ListingCard, but no Call / WhatsApp buttons, the
// guide page already has a contact box. A former rental keeps its
// monthly label: if the stored price says "per month", the formatted
// price gets " / mo" so it never reads as a sale price.
function SocietyListingCard({ l }: { l: Listing }) {
  const price = formatPrice(l.n, l.status) + (l.price.includes("per month") ? " / mo" : "");
  const pill = l.status === "rent" ? "FOR RENT" : l.status === "Sold out" ? "SOLD OUT" : "FOR SALE";
  const pillCls = l.status === "rent" ? "bg-[#005F90]" : "bg-anngan";
  return (
    <article className="card border border-slate-200 rounded-lg overflow-hidden bg-white shadow-[0_2px_14px_rgba(0,66,116,0.10)] flex flex-col h-full">
      <Link href={`/properties/${l.id}`} aria-label={l.title} className="relative block">
        <Image
          src={l.img.startsWith("http") ? l.img : `/img/${l.img}`}
          alt={l.title}
          width={592}
          height={444}
          className="w-full h-48 object-cover bg-navy"
          loading="lazy"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        <span className={`absolute top-3 left-3 ${pillCls} text-white text-xs font-extrabold px-3 py-1.5 rounded-full shadow`}>{pill}</span>
      </Link>
      <div className="p-4 flex flex-col flex-1">
        <p className="text-anngan-dark font-extrabold text-xl">{price}</p>
        <h3 className="font-semibold mt-1 line-clamp-2"><Link href={`/properties/${l.id}`} className="text-navy hover:text-anngan-dark">{l.title}</Link></h3>
        <p className="text-gray-600 text-sm mt-1">{l.loc}</p>
        <div className="flex gap-3 mt-3 flex-wrap text-sm text-navy font-semibold" aria-label={`${l.beds} beds, ${l.baths} baths, ${l.size}, ${l.type}`}>
          <span className="inline-flex items-center gap-1"><BedIcon size={18} /> {l.beds} Beds</span>
          <span className="inline-flex items-center gap-1"><BathIcon size={18} /> {l.baths} Baths</span>
          <span className="inline-flex items-center gap-1"><SizeIcon size={18} /> {l.size}</span>
          <span className="inline-flex items-center gap-1"><HomeIcon size={18} /> {l.type}</span>
        </div>
        <div className="flex gap-2 mt-auto pt-3">
          <Link href={`/properties/${l.id}`} className="btn btn-outline-navy">Details</Link>
        </div>
      </div>
    </article>
  );
}

// Split a Land Cost rate string ("5 Marla Zamidar File: Rs 850,000")
// into its file name and its price, for the Land Cost table.
function landCostRow(r: string): [string, string] {
  const i = r.indexOf(": Rs ");
  if (i < 0) return [r, ""];
  return [r.slice(0, i), r.slice(i + 2)];
}

export default async function SocietyGuidePage({ params }: { params: { slug: string } }) {
  const [content, settings, allListings, allProjects] = await Promise.all([
    getSiteContent().catch(() => null),
    getSettings().catch(() => SETTINGS),
    getListings().catch(() => LISTINGS),
    getProjects().catch(() => PROJECTS),
  ]);
  const guides = content && content.societies.length > 0 ? content.societies : DEFAULT_SOCIETIES;
  const g = guides.find((x) => societySlug(x.name) === params.slug);
  if (!g) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-navy">Society not found</h1>
        <p className="text-gray-600 mt-2">This society guide does not exist on anngan.com.</p>
        <p className="mt-4">
          <Link href="/societies" className="text-anngan-dark font-semibold underline">
            Back to all societies
          </Link>
        </p>
      </div>
    );
  }
  const guide = getSocietyGuide(params.slug);
  // Real listings in this society, in the guide order. A listed ID
  // that is not found is skipped silently, and if none resolve the
  // whole section stays hidden.
  const societyListings: Listing[] = [];
  if (guide && guide.listingIds) {
    for (const id of guide.listingIds) {
      const l = allListings.find((x) => x.id === id);
      if (l) societyListings.push(l);
    }
  }
  const project = guide && guide.projectId ? allProjects.find((p) => p.id === guide.projectId) : undefined;
  const telHref = "tel:+" + settings.phone.replace(/[^0-9]/g, "").replace(/^0+/, "");
  const waHref = "https://wa.me/" + settings.whatsapp.replace(/[^0-9]/g, "");
  return (
    <div>
      <p className="text-sm text-gray-600">
        <Link href="/societies" className="text-anngan-dark font-semibold">
          Societies Guide
        </Link>
        <span className="text-gray-600"> / {g.name}</span>
      </p>
      <h1 className="text-3xl font-bold text-navy mt-2">
        {/* BADGE 7 Dec 2026: no AVAILABLE badge on a society heading.
            Every listing on this site is Sold out, so a green
            AVAILABLE badge next to the name reads as "listings
            available" and contradicts the sold-out listings below.
            Sold Out and Coming Soon badges still show, they are
            honest. */}
        {g.name} <StatusBadge status={g.status} />
      </h1>
      {g.img ? (
        <FadeImage
          src={cityCardSrc(g.img)}
          alt={g.caption || g.name}
          width={1200}
          height={675}
          className="w-full aspect-[16/10] object-cover object-top rounded-lg mt-4 border border-gray-200"
          loading="eager"
          priority
          sizes="100vw"
        />
      ) : (
        <div className="w-full aspect-[16/10] bg-navy flex flex-col items-center justify-center text-white px-4 text-center rounded-lg mt-4">
          <span className="font-bold text-base mt-2">{g.name}</span>
          <span className="text-xs text-white/70 mt-1">Photo coming soon. Call the office for details.</span>
        </div>
      )}
      {g.caption ? <p className="text-xs text-gray-600 mt-2">{g.caption}</p> : null}
      <p className="text-gray-700 mt-4 leading-relaxed">{g.note}</p>
      {guide
        ? guide.sections.map((s) => {
            // The Official website line is a bare domain for the 5
            // societies that have one, so it is a real link that
            // opens in a new tab. KMC has no standalone site, its
            // text is a sentence, so it stays plain text.
            const isWebsiteLink =
              s.heading === "Official website" && !s.text.includes(" ") && s.text.includes(".");
            return (
              <Reveal key={s.heading}>
                <section className="mt-8">
                  <h2 className="text-2xl font-extrabold text-navy">{s.heading}</h2>
                  <div className="h-1 w-12 bg-anngan rounded mt-2" aria-hidden="true" />
                  {isWebsiteLink ? (
                    <p className="text-gray-700 mt-3 leading-relaxed">
                      <a href={"https://" + s.text} target="_blank" rel="noopener" className="text-anngan-dark font-semibold underline">
                        {s.text}
                      </a>
                    </p>
                  ) : (
                    <p className="text-gray-700 mt-3 leading-relaxed">{s.text}</p>
                  )}
                </section>
              </Reveal>
            );
          })
        : null}
      {societyListings.length > 0 ? (
        <section>
          <h2 className="text-xl font-bold text-navy mt-6">Properties in this society</h2>
          <p className="text-gray-700 mt-2 leading-relaxed">These houses are sold out. Call the office for similar houses in this society.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            {societyListings.map((l) => (
              <SocietyListingCard key={l.id} l={l} />
            ))}
          </div>
        </section>
      ) : null}
      {project ? (
        <section>
          <h2 className="text-xl font-bold text-navy mt-6">Project</h2>
          <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm mt-4">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-navy text-lg">{project.name}</h3>
              <StatusBadge status={project.status} showAvailable />
            </div>
            <p className="text-gray-600 text-sm mt-1">{project.loc}</p>
            <Link href={`/projects/${project.id}`} className="btn btn-red mt-3 inline-flex">
              View project
            </Link>
          </div>
          {project.id === "proj-1" ? (
            <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm mt-4">
              <h3 className="font-bold text-navy text-lg">Land Cost</h3>
              <table className="w-full text-sm mt-3 border border-gray-200 rounded-lg bg-white">
                <thead>
                  <tr className="bg-navy text-white text-left">
                    <th className="px-3 py-2">File</th>
                    <th className="px-3 py-2 text-right">Land cost</th>
                  </tr>
                </thead>
                <tbody>
                  {MGH_LAND_COST_RATES.map((r) => {
                    const [name, price] = landCostRow(r);
                    return (
                      <tr key={r} className="border-t border-gray-200">
                        <td className="px-3 py-2 font-semibold text-navy">{name}</td>
                        <td className="px-3 py-2 text-right font-semibold text-anngan-dark">{price}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="text-sm text-gray-600 mt-2">{MGH_LAND_COST_LINE}</p>
            </div>
          ) : null}
        </section>
      ) : null}
      {params.slug === "dha-lahore" ? (
        <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm mt-6">
          <h2 className="font-bold text-navy text-lg">DHA Lahore official maps</h2>
          <p className="text-sm text-gray-600 mt-1">
            Phase I to IX, Rahbar and EME maps, plus every other DHA city, are in our DHA area guide.
          </p>
          <div className="flex gap-2 mt-3 flex-wrap">
            <Link href="/dha/lahore" className="btn btn-red">See DHA Lahore maps</Link>
            <Link href="/dha" className="btn btn-outline-navy">All DHA cities</Link>
          </div>
        </div>
      ) : null}
      <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm mt-6">
        <h2 className="font-bold text-navy text-lg">Talk to the office about {g.name}</h2>
        <div className="flex gap-2 mt-3 flex-wrap">
          <a href={telHref} className="bg-[#004274] text-white px-4 py-2.5 rounded min-h-[48px] inline-flex items-center font-semibold">
            Call {settings.phone}
          </a>
          <a href={waHref} target="_blank" rel="noopener" className="bg-green-700 text-white px-4 py-2.5 rounded min-h-[48px] inline-flex items-center font-semibold">
            WhatsApp
          </a>
        </div>
        <p className="text-sm text-gray-600 mt-3">
          {settings.address} | {settings.email}
        </p>
      </div>
      <p className="mt-4 text-sm">
        <Link href="/societies" className="text-anngan-dark font-semibold underline">
          Back to all societies
        </Link>
      </p>
    </div>
  );
}
