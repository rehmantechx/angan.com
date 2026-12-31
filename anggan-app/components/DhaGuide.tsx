// Shared DHA area guide pieces, added 31 Dec 2026 on the owner
// order. Server-safe, no client state: map cards are plain links
// that open the full-size map image in a new tab, where the phone
// browser pinch-zooms natively. That reads better on a phone than
// a fitted lightbox for dense plot maps.
import Image from "next/image";
import type { DhaAuthority, DhaMap } from "../lib/dha";

export const DHA_OFFICE_PHONE = "+92 3008523399";
export const DHA_TEL_HREF = "tel:+923008523399";
export const DHA_WA_HREF =
  "https://wa.me/923008523399?text=" +
  encodeURIComponent("Hi Anngan, please tell me today's DHA availability.");

export function DhaCta({ place }: { place: string }) {
  return (
    <div className="mt-6 rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
      <p className="font-bold text-navy text-lg">Want a plot in {place}?</p>
      <p className="text-gray-600 text-sm mt-1">
        Prices and availability change. Call {DHA_OFFICE_PHONE} for today&apos;s availability.
      </p>
      <div className="flex gap-2 mt-3 flex-wrap">
        <a href={DHA_TEL_HREF} className="btn btn-navy">Call {DHA_OFFICE_PHONE}</a>
        <a href={DHA_WA_HREF} target="_blank" rel="noopener" className="btn btn-green">WhatsApp</a>
      </div>
    </div>
  );
}

export function DhaMapCard({ authority, map }: { authority: DhaAuthority; map: DhaMap }) {
  return (
    <article className="card border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm flex flex-col">
      <a
        href={map.src}
        target="_blank"
        rel="noopener"
        aria-label={`Open full size map: ${authority.name} ${map.label}`}
        className="block bg-white"
      >
        <Image
          src={map.src}
          alt={`${authority.name} ${map.label} map`}
          width={map.w}
          height={map.h}
          className="w-full h-44 sm:h-52 object-contain bg-white"
          loading="lazy"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      </a>
      <div className="p-3 flex flex-col flex-1">
        <h3 className="font-semibold text-navy">{map.label}</h3>
        <p className="text-xs text-gray-500 mt-0.5">
          Map: {authority.sourceName}.{" "}
          <a href={authority.sourceUrl} target="_blank" rel="noopener" className="underline">
            Source
          </a>
        </p>
        <div className="mt-auto pt-3">
          <a
            href={map.src}
            target="_blank"
            rel="noopener"
            className="btn btn-outline-navy text-sm"
          >
            Open full size map
          </a>
        </div>
      </div>
    </article>
  );
}
