// DHA area guide hub, added 31 Dec 2026 on the owner order.
// Addition only: 8 verified DHA authorities, official maps where
// the authority publishes them, honest labels where it does not.
// No prices, no availability claims. The existing DHA Lahore
// society guide stays canonical and is linked from here.
import type { Metadata } from "next";
import Link from "next/link";
import { DHA_AUTHORITIES_ORDERED } from "../../lib/dha";
import { DhaCard } from "../../components/DhaCard";
import { Reveal } from "../../components/Reveal";
import { DhaCta } from "../../components/DhaGuide";

export const dynamic = "force-static";
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "DHA Pakistan Area Guide and Official Maps | Anngan",
  description:
    "DHA Karachi including DHA City Karachi, Lahore, Islamabad-Rawalpindi, Multan, Bahawalpur, Gujranwala, Peshawar and Quetta: phases, sectors and official maps. Call +92 3008523399 for today's availability.",
  alternates: { canonical: "https://anngan.com/dha" },
};

export default function DhaHubPage() {
  return (
    <div>
      <h1 className="text-4xl sm:text-5xl font-black text-black">DHA Pakistan</h1>
      <p className="text-gray-500 mt-2">
        Every DHA city, its phases and its official maps. Pick a city.
      </p>
      <div className="grid gap-4 sm:gap-6 mt-6 sm:grid-cols-2">
        {DHA_AUTHORITIES_ORDERED.map((a, idx) => (
          <Reveal key={a.slug}>
            <DhaCard a={a} priority={idx < 2} />
          </Reveal>
        ))}
      </div>
      <Reveal>
        <div className="mt-6 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
          <p className="font-bold text-navy text-lg">Buying in DHA Lahore?</p>
          <p className="text-gray-600 text-sm mt-1">
            Read our DHA Lahore society guide first, then see the phase maps.
          </p>
          <div className="flex gap-2 mt-3 flex-wrap">
            <Link href="/societies/dha-lahore" className="btn btn-red">DHA Lahore guide</Link>
            <Link href="/dha/lahore" className="btn btn-outline-navy">DHA Lahore maps</Link>
          </div>
        </div>
      </Reveal>
      <DhaCta place="DHA" />
    </div>
  );
}
