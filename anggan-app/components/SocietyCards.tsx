import Image from "next/image";
import Link from "next/link";
import { SOCIETY_CARDS } from "../lib/societyCards";

// Vast Societies grid, 1 Jan 2027 (owner order): every DHA and the
// existing societies in one list, same pattern as the home strip
// screenshot: photo card, name bottom left, arrow. Uniform 4:3
// tiles, 2 columns phone, 4 desktop. Used on home and /societies.
export function SocietyCards() {
  return (
    <>
      <div className="grid gap-4 mt-4 grid-cols-2 lg:grid-cols-4">
        {SOCIETY_CARDS.map((c) => (
          <Link
            key={c.name}
            href={c.href}
            aria-label={c.name}
            className="card relative block rounded-lg overflow-hidden shadow-[0_2px_14px_rgba(0,66,116,0.10)] aspect-[4/3] bg-navy"
          >
            {c.img ? (
              <Image
                src={c.img}
                alt={c.alt}
                fill
                quality={90}
                sizes="(max-width: 768px) 50vw, 25vw"
                loading="lazy"
                className="object-cover object-top"
              />
            ) : (
              <span className="absolute inset-0 flex flex-col items-center justify-center text-white px-3 text-center">
                <svg viewBox="0 0 64 40" width="44" height="28" aria-hidden="true" className="shrink-0">
                  <path d="M4 38 V22 L32 4 L60 22 V38 H44 V26 H20 V38 Z" fill="none" stroke="#DDB78B" strokeWidth="3" strokeLinejoin="round" />
                </svg>
                <span className="text-xs text-white/70 mt-2">Photo coming soon</span>
              </span>
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" aria-hidden="true" />
            <span className="absolute bottom-0 left-0 right-0 p-3 text-white font-extrabold text-base sm:text-lg leading-tight">
              {c.name} &rarr;
            </span>
          </Link>
        ))}
      </div>
      <p className="mt-3 text-xs text-gray-500">
        DHA photos: Wikimedia Commons contributors, CC BY-SA, full credits on each DHA page. City landmark
        photos are city photos, not the DHA itself. Paragon City real photo coming soon.
      </p>
    </>
  );
}
