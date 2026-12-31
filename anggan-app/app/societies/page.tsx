// Societies guide landing page, rebuilt 7 Dec 2026 (user order):
// a visual city gateway like the old WordPress societies guide.
// One section only: the heading "Discover Popular Locations", the
// sub-line "Explore Societies For Living", and a grid of large
// landmark photos, one per city (seven cities since the 31 Dec
// 2026 city mapping fix: Lahore, Rawalpindi, Islamabad, Karachi,
// Multan, Mangla, Mirpur). The city name is huge bold red capitals as
// HTML text on the photo, never baked into the image. Clicking a
// city opens its city page (/societies/city/[city]). Almost no text
// on this page, by design: it feels like choosing a destination.
// The 6 researched society guide detail pages are untouched; the
// gateway is the entry, the guides stay the destination.
import { GATEWAY_CITIES } from "../../lib/cityGateway";
import { PhotoNameCard } from "../../components/PhotoNameCard";
import Link from "next/link";

// CACHING 7 Dec 2026 (user order: site must be live and fast, full
// autonomy): this public page is cached for 60 seconds (ISR), so the
// free Firebase plan is not read on every visit. An office change can
// take up to 60 seconds to show here. The root layout is force-dynamic,
// so this page opts back into static with force-static.
export const dynamic = "force-static";
export const revalidate = 60;

export default function SocietiesPage() {
  return (
    <div>
      <h1 className="text-4xl sm:text-5xl font-black text-black">Discover Popular Locations</h1>
      <p className="text-gray-500 mt-2">Explore Societies For Living</p>
      <div className="grid gap-4 sm:gap-6 mt-6 sm:grid-cols-2">
        {GATEWAY_CITIES.map((c, i) => (
          <PhotoNameCard
            key={c.slug}
            href={"/societies/city/" + c.slug}
            img={"/img/" + c.img}
            alt={c.alt}
            name={c.name}
            nameClass="text-5xl sm:text-6xl"
            priority={i < 2}
          />
        ))}
      </div>
      {/* DHA AREA GUIDE 31 Dec 2026 (owner order): one wide entry
          under the city grid to the DHA hub with official maps. */}
      <div className="mt-6 rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:flex sm:items-center sm:justify-between gap-4">
        <div>
          <p className="font-bold text-navy text-lg">DHA Pakistan Area Guide</p>
          <p className="text-gray-600 text-sm mt-1">
            All 8 DHA cities, their phases and official maps, in one place.
          </p>
        </div>
        <Link href="/dha" className="btn btn-red mt-3 sm:mt-0 shrink-0">Open DHA guide</Link>
      </div>
    </div>
  );
}
