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
import { SocietyCards } from "../../components/SocietyCards";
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
      {/* VAST SOCIETIES 1 Jan 2027 (owner order): every DHA along
          with Lahore inside the main Societies list itself, same
          photo-card pattern, plus Bahria Town, MGH Pakistan,
          Kashmir Modern City, Al-Kabir Town, Paragon City and
          Al Ghani Garden. The separate DHA section is merged into
          this one list, no messy duplication. */}
      <section id="societies" aria-label="Societies" className="mt-10 scroll-mt-24">
        <h2 className="text-3xl sm:text-4xl font-black text-black">Societies</h2>
        <p className="text-gray-500 mt-2">
          Every DHA in Pakistan and the societies Anngan covers. Pick a society.
        </p>
        <SocietyCards />
        <p className="mt-4 text-sm text-gray-600">
          All 8 DHA authorities in one guide:{" "}
          <Link href="/dha" className="text-navy font-semibold underline">
            Open the DHA Pakistan guide
          </Link>
          . Call +92 3008523399 for today&apos;s availability.
        </p>
      </section>
    </div>
  );
}
