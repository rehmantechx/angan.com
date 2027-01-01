// DHA authority card, 1 Jan 2027 (owner order): the same pictorial
// PhotoNameCard style as the DHA Lahore society card, used on
// Societies, the DHA hub and Browse by city pages. The official
// authority logo sits in the card body for identification only.
// City landmark photos are labelled as city photos in the data.
import type { DhaAuthority } from "../lib/dha";
import { PhotoNameCard } from "./PhotoNameCard";

export function dhaCardImg(a: DhaAuthority): string {
  if (a.photo) return a.photo.src;
  if (a.maps.length > 0) return a.maps[0].src;
  return "";
}

export function dhaMapLine(a: DhaAuthority): string {
  if (a.maps.length > 0) return `${a.maps.length} official maps inside. Tap to see.`;
  if (a.viewerLinks) return "Official map viewer links inside. Tap to see.";
  return "Official website link inside. Tap to see.";
}

export function DhaCard({ a, priority }: { a: DhaAuthority; priority?: boolean }) {
  return (
    <PhotoNameCard
      href={"/dha/" + a.slug}
      img={dhaCardImg(a)}
      alt={a.photo ? a.photo.alt : a.name}
      name={a.name}
      nameClass="text-3xl sm:text-4xl"
      priority={priority}
    >
      <div className="p-4 flex gap-3 items-start">
        {a.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={a.logo.src}
            alt={a.name + " official logo"}
            width={a.logo.w}
            height={a.logo.h}
            loading="lazy"
            className="h-12 w-auto max-w-[72px] shrink-0 object-contain"
          />
        ) : null}
        <div className="min-w-0">
          <p className="text-gray-700 text-sm">{a.tagline}</p>
          {a.slug === "karachi" ? (
            <p className="text-gray-700 text-sm mt-1">
              Includes DHA City Karachi, the 16-sector sub-project.
            </p>
          ) : null}
          <p className="text-navy font-semibold text-sm mt-1">{dhaMapLine(a)}</p>
        </div>
      </div>
    </PhotoNameCard>
  );
}
