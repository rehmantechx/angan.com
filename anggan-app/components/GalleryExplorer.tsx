// Gallery explorer, layout cleaned 1 Jan 2027 (owner complaint:
// gallery too messy). Same media, categories, kinds, credits,
// lightbox and video rules as the 31 Dec 2026 restructure, with
// one uniform tile grid for every kind, single-line captions and
// filter chips in tidy scrollable rows that never wrap messily
// on a phone. Videos show a poster tile the same size as photos
// and play in place on tap only, never autoplay: speech clips
// keep sound, muted clips stay silent, preload none.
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

// Clip lengths in seconds, measured from the published files.
const VIDEO_SECONDS: Record<string, number> = {
  "/img/mgh/mgh-clip-lake.mp4": 13,
  "/img/mgh/mgh-clip-entrance.mp4": 10,
  "/img/mgh/mgh-clip-evening-water.mp4": 5,
  "/img/mgh/mgh-clip-hillside-villas.mp4": 10,
  "/img/mgh/mgh-clip-villas-sunset.mp4": 10,
  "/img/gallery/team/office-address.mp4": 24,
  "/img/gallery/team/mgh-office-team-address.mp4": 24,
  "/img/gallery/team/conference-table-meeting.mp4": 40,
  "/img/gallery/team/office-meeting.mp4": 27,
};

function durationLabel(src?: string): string | null {
  if (!src || !(src in VIDEO_SECONDS)) return null;
  const s = VIDEO_SECONDS[src];
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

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
        "shrink-0 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-anngan " +
        (active
          ? "border-navy bg-navy text-white"
          : "border-gray-300 bg-white text-navy hover:border-navy")
      }
    >
      {label} <span className={active ? "text-white/80" : "text-gray-500"}>{count}</span>
    </button>
  );
}

function FilterRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {children}
    </div>
  );
}

function VideoTile({ item }: { item: GalleryItem }) {
  const [playing, setPlaying] = useState(false);
  const duration = durationLabel(item.videoSrc);
  if (playing && item.videoSrc) {
    return (
      <video
        src={item.videoSrc}
        poster={item.poster}
        controls
        autoPlay
        muted={item.muted}
        playsInline
        preload="auto"
        aria-label={`Video: ${item.caption}`}
        className="aspect-[4/3] w-full rounded-lg border border-gray-200 bg-black object-contain"
      />
    );
  }
  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group relative block w-full overflow-hidden rounded-lg border border-gray-200 bg-black text-left focus:outline-none focus:ring-2 focus:ring-anngan"
      aria-label={`Play video: ${item.caption}${item.muted ? " (muted)" : " (with sound)"}`}
    >
      {item.poster ? (
        <Image
          src={item.poster}
          alt={item.caption}
          width={800}
          height={600}
          className="aspect-[4/3] w-full object-cover"
          loading="lazy"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
      ) : (
        <span className="block aspect-[4/3] w-full bg-navy" />
      )}
      <span className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-anngan text-white shadow-lg transition group-hover:scale-105">
          <svg viewBox="0 0 24 24" className="ml-0.5 h-5 w-5 fill-current" aria-hidden="true">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      </span>
      <span className="absolute left-2 top-2 rounded-full bg-navy px-2 py-0.5 text-[11px] font-bold text-white">
        Video
      </span>
      {duration ? (
        <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-bold text-white">
          {duration}
        </span>
      ) : null}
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
      <div className="mt-5 space-y-2">
        <FilterRow label="Gallery category">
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
        </FilterRow>
        <FilterRow label="Media kind">
          <Chip
            active={kind === "all"}
            label="All kinds"
            count={Object.values(kindCounts).reduce((a, b) => a + b, 0)}
            onClick={() => setKind("all")}
          />
          {GALLERY_KINDS.map((k) => (
            <Chip key={k} active={kind === k} label={KIND_PLURAL[k]} count={kindCounts[k]} onClick={() => setKind(k)} />
          ))}
        </FilterRow>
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
                <section key={c.id} className="mt-12" aria-label={`${c.name} gallery`}>
                  <div className="border-l-4 border-anngan pl-3">
                    <h2 className="flex flex-wrap items-baseline gap-x-2 text-left text-2xl font-bold text-navy">
                      {c.name}
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-bold text-gray-600">
                        {c.items.length} items
                      </span>
                    </h2>
                    <p className="mt-0.5 text-left text-sm text-gray-600">{c.location}</p>
                  </div>
                  {shownKinds.length === 0 ? (
                    <p className="mt-4 rounded-lg border border-gray-200 bg-white p-4 text-gray-600">
                      Media coming soon. Nothing verified is published for this filter yet.
                    </p>
                  ) : null}
                  {shownKinds.map((k) => {
                    const items = c.items.filter((i) => i.kind === k);
                    const note = notes.find((n) => n.kind === k);
                    return (
                      <div key={k} className="mt-7">
                        <h3 className="flex items-center gap-2 text-left text-base font-bold uppercase tracking-wide text-navy">
                          {KIND_PLURAL[k]}
                          <span className="text-sm font-bold normal-case tracking-normal text-gray-500">
                            {items.length}
                          </span>
                          <span className="h-px flex-1 bg-gray-200" aria-hidden="true" />
                        </h3>
                        {items.length > 0 ? (
                          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
                            {items.map((item) => (
                              <figure
                                key={(item.src ?? item.videoSrc ?? "") + item.caption}
                                className="min-w-0"
                              >
                                {item.kind === "Video" && item.videoSrc ? (
                                  <VideoTile item={item} />
                                ) : item.src ? (
                                  <button
                                    type="button"
                                    onClick={() => open(imageIndex.get(item) ?? 0)}
                                    className="relative block w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-50 text-left focus:outline-none focus:ring-2 focus:ring-anngan"
                                    aria-label={`Zoom ${item.kind.toLowerCase()}: ${item.caption}`}
                                  >
                                    <Image
                                      src={item.src}
                                      alt={item.caption}
                                      width={800}
                                      height={600}
                                      className={
                                        "aspect-[4/3] w-full " +
                                        (item.kind === "Photo" ? "object-cover" : "object-contain")
                                      }
                                      loading="lazy"
                                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                                    />
                                    <span className="absolute left-2 top-2 rounded-full bg-navy px-2 py-0.5 text-[11px] font-bold text-white">
                                      {item.kind}
                                    </span>
                                  </button>
                                ) : null}
                                <figcaption className="mt-1.5 text-left">
                                  <span
                                    className="block truncate text-sm font-bold text-navy"
                                    title={item.caption}
                                  >
                                    {item.caption}
                                  </span>
                                  {item.credit ? (
                                    <span
                                      className="block truncate text-[11px] text-gray-500"
                                      title={item.credit}
                                    >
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
