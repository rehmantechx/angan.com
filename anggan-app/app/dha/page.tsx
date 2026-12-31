// DHA area guide hub, added 31 Dec 2026 on the owner order.
// Addition only: 8 verified DHA authorities, official maps where
// the authority publishes them, honest labels where it does not.
// No prices, no availability claims. The existing DHA Lahore
// society guide stays canonical and is linked from here.
import type { Metadata } from "next";
import Link from "next/link";
import { DHA_AUTHORITIES, DhaAuthority } from "../../lib/dha";
import { PhotoNameCard } from "../../components/PhotoNameCard";
import { Reveal } from "../../components/Reveal";
import { DhaCta } from "../../components/DhaGuide";

export const dynamic = "force-static";
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "DHA Pakistan Area Guide and Official Maps | Anngan",
  description:
    "DHA Lahore, Karachi, Islamabad-Rawalpindi, Multan, Gujranwala, Bahawalpur, Peshawar and Quetta: phases, sectors and official maps. Call +92 3008523399 for today's availability.",
  alternates: { canonical: "https://anngan.com/dha" },
};

// Card picture: real authority photo where a freely licensed one
// exists, otherwise the authority's own official map preview, a
// real city landmark photo for Multan, or a plain card for Quetta.
// Never a wrong-city photo, never an AI image.
function cardImg(a: DhaAuthority): string {
  if (a.photo) return a.photo.src;
  if (a.slug === "multan") return "/img/city-multan-shah-rukn-sky.jpg";
  if (a.maps.length > 0) return a.maps[0].src;
  return "";
}

function mapLine(a: DhaAuthority): string {
  if (a.maps.length > 0) return `${a.maps.length} official maps inside. Tap to see.`;
  if (a.viewerLinks) return "Official map viewer links inside. Tap to see.";
  return "Official website link inside. Tap to see.";
}

export default function DhaHubPage() {
  return (
    <div>
      <h1 className="text-4xl sm:text-5xl font-black text-black">DHA Pakistan</h1>
      <p className="text-gray-500 mt-2">
        Every DHA city, its phases and its official maps. Pick a city.
      </p>
      <div className="grid gap-4 sm:gap-6 mt-6 sm:grid-cols-2">
        {DHA_AUTHORITIES.map((a, i) => (
          <Reveal key={a.slug}>
            <PhotoNameCard
              href={"/dha/" + a.slug}
              img={cardImg(a)}
              alt={a.photo ? a.photo.alt : a.name}
              name={a.name}
              nameClass="text-3xl sm:text-4xl"
              priority={i < 2}
            >
              <div className="p-4">
                <p className="text-gray-700 text-sm">{a.tagline}</p>
                <p className="text-navy font-semibold text-sm mt-1">{mapLine(a)}</p>
              </div>
            </PhotoNameCard>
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
