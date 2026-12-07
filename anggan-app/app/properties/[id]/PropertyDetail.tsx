// Listing detail body, client side: the listing row is refreshed
// from Firestore, so an office edit in /admin shows here with no
// code change and no redeploy. The page itself
// (app/properties/[id]/page.tsx) is a server component so the SEO
// fields saved in /admin can feed generateMetadata().
"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LISTINGS } from "../../../lib/seed";
import { resolveListing, getSettings, normalizeSlug } from "../../../lib/db";
import { SETTINGS, OfficeSettings } from "../../../lib/seed";
import { EnquiryForm } from "../../../components/EnquiryForm";
import { Lightbox, GalleryLightbox } from "../../../components/Lightbox";
import { formatPrice, whatsappFor } from "../../../lib/formatPrice";
import { BedIcon, BathIcon, SizeIcon, HomeIcon } from "../../../lib/icons";
import { ListingCard } from "../../../components/ListingCard";
import { Reveal } from "../../../components/Reveal";
import type { Listing } from "../../../lib/seed";

export function PropertyDetail({ id, initialListing, initialSettings }: { id: string; initialListing?: Listing; initialSettings?: OfficeSettings }) {
  // First-paint fix 7 Dec 2026: start from the server-resolved row
  // when the page passed one, otherwise the seed. The client-side
  // lookup in useEffect still refreshes the row after, for
  // freshness. A listing with no server row and no seed row still
  // waits for the live lookup before saying "not found", exactly
  // as before, so a new live listing never 404s here.
  // Follow-up 7 Dec 2026: the office settings also start from the
  // server-resolved settings the page passed in, so the Call and
  // WhatsApp buttons show the live office phone on first paint
  // instead of the seed phone until the client-side settings fetch
  // lands. (Same root cause and same fix as the contact page,
  // 860b030.) The client-side settings fetch still refreshes after,
  // for freshness.
  const seedListing = LISTINGS.find(
    (x) => x.id === id || normalizeSlug(x.slug || "") === normalizeSlug(id)
  );
  const initial = initialListing ?? seedListing;
  const [l, setL] = useState<Listing | null>(initial ?? null);
  const [loading, setLoading] = useState(!initial);
  const [settings, setSettings] = useState<OfficeSettings>(initialSettings ?? SETTINGS);
  useEffect(() => { getSettings().then((s) => setSettings(s)).catch(() => {}); }, []);

  useEffect(() => {
    let cancelled = false;
    // Seed first, then a Firestore document read by id, then the local
    // store. A live listing created in the dashboard is not in the seed,
    // so the old seed-only lookup 404ed for every new listing. The fetch
    // runs in the browser, the same path the /properties list uses, so it
    // sees Firestore listings and local test-mode listings alike.
    // SEO 27 Nov 2026: resolves by id OR by a saved URL slug, so a
    // slug address opens the same listing as the id address.
    resolveListing(id).then((row) => {
      if (cancelled) return;
      setL(row && row.liveStatus === "live" && row.visible !== false ? row : null);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <p>Loading property...</p>;
  if (!l) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-navy">Property not found</h1>
        <p className="mt-2 text-gray-600">This property does not exist, or it is not live yet.</p>
        <p className="mt-4">
          <Link href="/properties" className="text-anngan-dark font-semibold underline">Back to all properties</Link>
        </p>
      </div>
    );
  }
  const others = LISTINGS.filter((x) => x.id !== l.id && x.city === l.city).slice(0, 3);

  return (
    <div>
      <Reveal>
        <p className="text-sm">
          <Link href="/properties" className="text-anngan-dark font-semibold">All properties</Link>
          <span className="text-gray-600"> / {l.title}</span>
        </p>
        <h1 className="text-3xl font-bold text-navy mt-2">{l.title}</h1>
        <p className="text-gray-600 mt-1">{l.loc}</p>
        <p className="text-anngan-dark font-extrabold text-3xl mt-3">{formatPrice(l.n, l.status)}</p>
        <p className="mt-2"><span className={l.status === "rent" ? "bg-[#005F90] text-white text-xs font-extrabold px-3 py-1.5 rounded-full" : "bg-anngan text-white text-xs font-extrabold px-3 py-1.5 rounded-full"}>{l.status === "rent" ? "FOR RENT" : l.status === "Sold out" ? "SOLD OUT" : "FOR SALE"}</span></p>

        {/* CONTACT 5 Dec 2026: Call and WhatsApp sit right under the
            price and status, before the photos, so a buyer sees them
            at once instead of scrolling past the long facts table. */}
        <div className="flex gap-2 mt-4 flex-wrap">
          {/* PHN-01: Call is blue everywhere, WhatsApp green. */}
          <a href={"tel:+" + settings.phone.replace(/[^0-9]/g, "").replace(/^0+/, "")} className="btn btn-navy">Call {settings.phone}</a>
          <a href={whatsappFor(l.title, l.city, formatPrice(l.n, l.status), settings.whatsapp)} target="_blank" rel="noopener" className="btn btn-green">WhatsApp</a>
        </div>
      </Reveal>

      {(() => {
        // PHOTOS 26 Nov 2026: a listing can now carry several photos
        // (create-listing needs at least 3). Show them all as one
        // gallery: one big photo first, small photos under it, tap any
        // photo to zoom, Next and Prev move through them. A listing
        // with one photo shows that one photo, as before.
        const srcs = l.photos && l.photos.length > 0 ? l.photos : l.img ? [l.img] : [];
        const images = srcs.map((s) => ({ src: s.startsWith("http") ? s : `/img/${s}`, alt: l.title }));
        if (images.length === 0) return null;
        if (images.length === 1) {
          return (
            <div className="mt-5">
              <Lightbox images={images} label={l.title} />
            </div>
          );
        }
        return (
          <div className="mt-5">
            <p className="text-sm text-gray-600">Tap a photo to see it big. {images.length} photos.</p>
            <GalleryLightbox images={images}>
              {(open) => (
                <div className="mt-2">
                  <button type="button" onClick={() => open(0)} className="block w-full text-left focus:outline-none focus:ring-2 focus:ring-anngan rounded-lg" aria-label={"Zoom photo 1 of " + images.length}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={images[0].src} alt={l.title} className="w-full h-auto rounded-lg object-contain bg-navy" />
                  </button>
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    {images.map((im, i) => (
                      <button key={im.src + i} type="button" onClick={() => open(i)} className="block focus:outline-none focus:ring-2 focus:ring-anngan rounded-lg" aria-label={"Zoom photo " + (i + 1) + " of " + images.length}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={im.src} alt={l.title + " photo " + (i + 1)} className="w-full aspect-square object-cover rounded-lg bg-gray-100 border border-gray-200" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </GalleryLightbox>
          </div>
        );
      })()}

      <Reveal>
        <div className="grid gap-6 mt-8 lg:grid-cols-2">
        <div>
          <h2 className="text-xl font-bold text-navy">Property facts</h2>
          <div className="flex gap-3 mt-3 flex-wrap text-sm text-navy font-semibold">
            <span className="inline-flex items-center gap-1"><BedIcon size={18} /> {l.beds} Beds</span>
            <span className="inline-flex items-center gap-1"><BathIcon size={18} /> {l.baths} Baths</span>
            <span className="inline-flex items-center gap-1"><SizeIcon size={18} /> {l.size}</span>
            <span className="inline-flex items-center gap-1"><HomeIcon size={18} /> {l.type}</span>
          </div>
          <dl className="mt-3 border border-gray-200 rounded-lg divide-y divide-gray-200 bg-white">
            {[
              ["Price", formatPrice(l.n, l.status)],
              ["City", l.city],
              ["Area", l.loc],
              ["Size", l.size],
              ["Type", l.type],
              ["Bedrooms", String(l.beds)],
              ["Bathrooms", String(l.baths)],
              ["For", l.status === "sale" ? "Sale" : l.status === "rent" ? "Rent" : "Sold out"],
            ].map(([label, value]) => (
              <div key={label} className="grid grid-cols-3 gap-2 px-4 py-2 text-sm">
                <dt className="font-semibold text-navy">{label}</dt>
                <dd className="col-span-2">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <EnquiryForm asked={l.title} compact />
        </div>
        </div>
      </Reveal>
      {/* BACK 5 Dec 2026: the link sits in its own full-width row
          below the grid, above "More in {city}", not orphaned under
          the enquiry form in the right column. */}
      <p className="mt-6 text-sm">
        <Link href="/properties" className="text-anngan-dark font-semibold underline">Back to all properties</Link>
      </p>
      {others.length > 0 ? (
        <Reveal>
          <div className="mt-8">
            <h2 className="text-xl font-bold text-navy">More in {l.city}</h2>
            <div className="grid gap-4 mt-3 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((o) => (
                <ListingCard key={o.id} l={o} />
              ))}
            </div>
          </div>
        </Reveal>
      ) : null}
    </div>
  );
}
