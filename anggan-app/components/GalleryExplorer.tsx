// Gallery explorer, restructured 31 Dec 2026 (owner order).
// Category filter (MGH, DHA, Kashmir Modern City, Pak China,
// Al Ghani) plus kind filter (Photo, Plan, Map, Document, Video).
// Every tile carries a visible kind label. Images open in the
// existing lightbox. Videos play in place on tap only, never
// autoplay: speech clips keep sound, muted clips stay silent,
// preload none. Empty kinds show an honest media coming soon
// note where the data provides one, never a fake image.
"use client";
import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { GalleryLightbox } from "./Lightbox";
import {
  GALLERY_CATEGORIES,
  GALLERY_KINDS,
  GalleryCategoryId,
  GalleryItem,
  GalleryKind,
} from "../lib/galleryMedia";

type CategoryFilter = GalleryCategoryId | "all";
type KindFilter = GalleryKind | "all";

const KIND_PLURAL: Record<GalleryKind, string> = {
  Photo: "Photos",
  Plan: "Plans",
  Map: "Maps",
  Document: "Documents",
  Video: "Videos",
};

function Chip({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={
        "rounded-full border px-3 py-1.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-anngan " +
        (active
          ? "border-navy bg-navy text-white"
          : "border-gray-300 bg-white text-navy hover:border-navy")
      }
    >
      {label} <span className={active ? "text-white/80" : "text-gray-500"}>{count}</span>
    </button>
  );
}

export function GalleryExplorer() {
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [kind, setKind] = useState<KindFilter>("all");

  const total = GALLERY_CATEGORIES.reduce((n, c) => n + c.items.length, 0);
  const kindCounts = useMemo(() => {
    const counts = {} as Record<GalleryKind, number>;
    for (const k of GALLERY_KINDS) {
      counts[k] = GALLERY_CATEGORIES.filter((c) => category === "all" || c.id === category)
        .reduce((n, c) => n + c.items.filter((i) => i.kind === k).length, 0);
    }
    return counts;
  }, [category]);

  const visibleCategories = GALLERY_CATEGORIES.filter(
    (c) => category === "all" || c.id === category
  );

  // Flat image list in render order for the lightbox. Videos are
  // not lightbox images; they play in place.
  const lightboxImages: { src: string; alt: string }[] = [];
  const imageIndex = new Map<GalleryItem, number>();
  for (const c of visibleCategories) {
    for (const k of GALLERY_KINDS) {
      if (kind !== "all" && k !== kind) continue;
      for (const item of c.items.filter((i) => i.kind === k)) {
        if (item.src) {
          imageIndex.set(item, lightboxImages.length);
          lightboxImages.push({ src: item.src, alt: `${item.caption} (${item.kind})` });
        }
      }
    }
  }

  return (
    <div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Gallery category">
        <Chip active={category === "all"} label="All" count={total} onClick={() => setCategory("all")} />
        {GALLERY_CATEGORIES.map((c) => (
          <Chip
            key={c.id}
            active={category === c.id}
            label={c.name}
            count={c.items.length}
            onClick={() => setCategory(c.id)}
          />
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Media kind">
        <Chip
          active={kind === "all"}
          label="All kinds"
          count={Object.values(kindCounts).reduce((a, b) => a + b, 0)}
          onClick={() => setKind("all")}
        />
        {GALLERY_KINDS.map((k) => (
          <Chip key={k} active={kind === k} label={KIND_PLURAL[k]} count={kindCounts[k]} onClick={() => setKind(k)} />
        ))}
      </div>

      <GalleryLightbox images={lightboxImages}>
        {(open) => (
          <>
            {visibleCategories.map((c) => {
              const notes = c.emptyNotes.filter((n) => kind === "all" || n.kind === kind);
              const shownKinds = GALLERY_KINDS.filter(
                (k) =>
                  (kind === "all" || k === kind) &&
                  (c.items.some((i) => i.kind === k) || notes.some((n) => n.kind === k))
              );
              return (
                <section key={c.id} className="mt-10" aria-label={`${c.name} gallery`}>
                  <h2 className="text-2xl font-bold text-navy text-left">
                    {c.name}{" "}
                    <span className="text-base font-bold text-gray-500">{c.items.length}</span>
                  </h2>
                  <p className="text-sm text-gray-600 mt-1 text-left">{c.location}</p>
                  {shownKinds.length === 0 ? (
                    <p className="mt-4 rounded-lg border border-gray-200 bg-white p-4 text-gray-600">
                      Media coming soon. Nothing verified is published for this filter yet.
                    </p>
                  ) : null}
                  {shownKinds.map((k) => {
                    const items = c.items.filter((i) => i.kind === k);
                    const note = notes.find((n) => n.kind === k);
                    return (
                      <div key={k} className="mt-6">
                        <h3 className="text-lg font-bold text-navy text-left">
                          {KIND_PLURAL[k]}{" "}
                          <span className="text-sm font-bold text-gray-500">{items.length}</span>
                        </h3>
                        {items.length > 0 ? (
                          <div
                            className={
                              k === "Photo" || k === "Video"
                                ? "grid gap-4 mt-3 sm:grid-cols-2"
                                : "grid gap-4 mt-3 grid-cols-2 lg:grid-cols-3"
                            }
                          >
                            {items.map((item) => (
                              <figure
                                key={(item.src ?? item.videoSrc ?? "") + item.caption}
                                className={item.portrait ? "min-w-0 mx-auto w-full max-w-[340px]" : "min-w-0"}
                              >
                                {item.kind === "Video" && item.videoSrc ? (
                                  <video
                                    src={item.videoSrc}
                                    poster={item.poster}
                                    controls
                                    muted={item.muted}
                                    playsInline
                                    preload="none"
                                    aria-label={`Video: ${item.caption}`}
                                    className={
                                      item.portrait
                                        ? "mx-auto w-full max-w-[340px] aspect-[9/16] rounded-lg bg-black border border-gray-200 object-cover"
                                        : "w-full aspect-[16/10] rounded-lg bg-black border border-gray-200 object-cover"
                                    }
                                  />
                                ) : item.src ? (
                                  <button
                                    type="button"
                                    onClick={() => open(imageIndex.get(item) ?? 0)}
                                    className="relative block w-full text-left focus:outline-none focus:ring-2 focus:ring-anngan rounded-lg"
                                    aria-label={`Zoom ${item.kind.toLowerCase()}: ${item.caption}`}
                                  >
                                    <Image
                                      src={item.src}
                                      alt={item.caption}
                                      width={1200}
                                      height={750}
                                      className={
                                        "w-full rounded-lg object-contain bg-white border border-gray-200 " +
                                        (item.kind === "Photo" ? "aspect-[16/10]" : "aspect-[4/3]")
                                      }
                                      loading="lazy"
                                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                    />
                                    <span className="absolute left-2 top-2 rounded-full bg-navy px-2 py-0.5 text-xs font-bold text-white">
                                      {item.kind}
                                    </span>
                                  </button>
                                ) : null}
                                <figcaption className="mt-2 text-left">
                                  <span className="font-bold text-navy">{item.caption}</span>{" "}
                                  <span className="text-xs font-bold uppercase tracking-wide text-gray-500">
                                    {item.kind}
                                  </span>
                                  {item.credit ? (
                                    <span className="block text-xs text-gray-500 mt-0.5">
                                      {item.creditHref ? (
                                        <a
                                          href={item.creditHref}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="underline"
                                        >
                                          {item.credit}
                                        </a>
                                      ) : (
                                        item.credit
                                      )}
                                    </span>
                                  ) : null}
                                </figcaption>
                              </figure>
                            ))}
                          </div>
                        ) : null}
                        {note ? (
                          <p className="mt-3 rounded-lg border border-gray-200 bg-white p-4 text-gray-600">
                            {note.text}
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                  {c.projectHref ? (
                    <p className="mt-6">
                      <Link href={c.projectHref} className="btn btn-red">
                        {c.projectLabel}
                      </Link>
                    </p>
                  ) : null}
                </section>
              );
            })}
          </>
        )}
      </GalleryLightbox>
    </div>
  );
}
