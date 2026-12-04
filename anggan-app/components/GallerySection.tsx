// Gallery section, rebuilt 4 Dec 2026 (user order: the gallery layout
// was bad). A dedicated photo gallery, not the project detail layout.
// Photos only, in one uniform 16/10 grid, every tile the same size,
// the whole photo showing, nothing cut. Wide images (a marketing
// banner, a map) get full-width rows at their natural ratio, so
// nothing is letterboxed and no grid cell is left empty. Tap a photo
// to zoom. All headings and captions are left-aligned. The Zamindar
// File letter is a document, not a photo, so it is not shown here.
"use client";
import Image from "next/image";
import Link from "next/link";
import { GalleryLightbox } from "./Lightbox";

export type GalleryPhoto = { file: string; caption: string };

// Real size of each wide image, measured from the file, so the
// full-width row keeps the true ratio and never letterboxes. The
// Al Ghani map is a tall portrait poster (905 by 1280), not a wide
// image, so it is shown at a smaller width instead of a full-width
// row, which would be about 1810px tall on desktop.
const WIDE_DIMS: Record<string, { w: number; h: number }> = {
  "mgh-map.jpg": { w: 1200, h: 375 },
  "alghani-hero.jpeg": { w: 1200, h: 458 },
  "alghani-anngan.jpg": { w: 905, h: 1280 },
};

export function GallerySection({
  name,
  location,
  projectId,
  gridPhotos,
  widePhotos,
}: {
  name: string;
  location: string;
  projectId: string;
  gridPhotos: GalleryPhoto[];
  widePhotos: GalleryPhoto[];
}) {
  const images = [...gridPhotos, ...widePhotos].map((ph) => ({
    src: `/img/${ph.file}`,
    alt: ph.caption,
  }));
  const gridCount = gridPhotos.length;
  return (
    <section className="mt-10">
      <h2 className="text-2xl font-bold text-navy text-left">{name}</h2>
      <p className="text-sm text-gray-600 mt-1 text-left">{location}</p>
      <GalleryLightbox images={images}>
        {(open) => (
          <>
            {gridCount > 0 ? (
              <div className="grid gap-4 mt-4 sm:grid-cols-2">
                {gridPhotos.map((ph, i) => (
                  <figure key={ph.file}>
                    <button type="button" onClick={() => open(i)} className="block w-full text-left focus:outline-none focus:ring-2 focus:ring-anngan rounded-lg" aria-label={"Zoom photo: " + ph.caption}>
                      <Image src={`/img/${ph.file}`} alt={ph.caption} width={1200} height={750} className="w-full aspect-[16/10] rounded-lg object-contain bg-white border border-gray-200" loading={i === 0 ? "eager" : "lazy"} sizes="(max-width: 768px) 100vw, 50vw" />
                    </button>
                    <figcaption className="font-bold text-navy mt-2 text-left">{ph.caption}</figcaption>
                  </figure>
                ))}
              </div>
            ) : null}
            {widePhotos.map((ph, wi) => {
              const dims = WIDE_DIMS[ph.file] ?? { w: 1600, h: 900 };
              const portrait = dims.h > dims.w;
              return (
                <figure key={ph.file} className={portrait ? "mt-4 max-w-[560px]" : "mt-4"}>
                  <button type="button" onClick={() => open(gridCount + wi)} className="block w-full text-left focus:outline-none focus:ring-2 focus:ring-anngan rounded-lg" aria-label={"Zoom photo: " + ph.caption}>
                    <Image src={`/img/${ph.file}`} alt={ph.caption} width={dims.w} height={dims.h} className="w-full h-auto rounded-lg object-contain bg-white border border-gray-200" loading="lazy" sizes={portrait ? "560px" : "100vw"} />
                  </button>
                  <figcaption className="font-bold text-navy mt-2 text-left">{ph.caption}</figcaption>
                </figure>
              );
            })}
          </>
        )}
      </GalleryLightbox>
      <p className="mt-6">
        <Link href={`/projects/${projectId}`} className="btn btn-red">
          View project
        </Link>
      </p>
    </section>
  );
}
