// Society guide page, 4 Dec 2026 (user order): a proper guide, not
// a redirect to listings. Shows the society photo, name, status
// badge, the guide text (the society note, which the office can
// expand in /admin, Societies), and the office contact. The society
// is resolved from the live site content first, falling back to the
// seed, so an office edit shows here. The address comes from the
// society name (societySlug), the same function the /societies cards
// use, so the card link and this page can never disagree.
import type { Metadata } from "next";
import Link from "next/link";
import { FadeImage } from "../../../components/FadeImage";
import { StatusBadge } from "../../../components/StatusBadge";
import { DEFAULT_SOCIETIES, societySlug } from "../../../lib/seed";
import { getSiteContent, cityCardSrc } from "../../../lib/siteContent";
import { getSettings } from "../../../lib/db";
import { SETTINGS } from "../../../lib/seed";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const content = await getSiteContent().catch(() => null);
  const guides = content && content.societies.length > 0 ? content.societies : DEFAULT_SOCIETIES;
  const g = guides.find((x) => societySlug(x.name) === params.slug);
  if (!g) return { title: "Society not found | Anngan" };
  return { title: g.name + " | Anngan" };
}

export default async function SocietyGuidePage({ params }: { params: { slug: string } }) {
  const content = await getSiteContent().catch(() => null);
  const settings = await getSettings().catch(() => SETTINGS);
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
        {g.name} <StatusBadge status={g.status} showAvailable />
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
