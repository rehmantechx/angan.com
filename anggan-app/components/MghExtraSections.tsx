// MGH Pakistan extra sections, owner-supplied pack 31 Dec 2026.
// Addition only for /projects/proj-1. Text copied word for word
// from the pack CONTENT.md, media in public/img/mgh/, artist
// impression labels kept visible. Block A sits between the intro
// and Photos, Block B full width after the Project facts grid.
"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { GalleryLightbox } from "./Lightbox";
import { Reveal } from "./Reveal";

type Img = { src: string; alt: string; width: number; height: number };

const img = (file: string, alt: string, width: number, height: number): Img => ({
  src: "/img/mgh/" + file,
  alt,
  width,
  height,
});

const LAKE_VIEW = img("mgh-lake-view-villas.webp", "Rows of villas with terracotta roofs", 1600, 900);
const PRECINCT_3 = img("mgh-precinct-3-modern-houses-impression.webp", "Modern houses, artist’s impression", 706, 448);
const HOMES_HILLS = img("mgh-homes-hills-lake.webp", "MGH homes between green hills and the lake", 1600, 900);
const PRECINCT_1 = img("mgh-precinct-1-road.webp", "Road through the villas", 1600, 898);
const PRECINCT_2 = img("mgh-precinct-2-impression.webp", "Precinct 2, artist’s impression", 1500, 844);
const PRECINCT_4 = img("mgh-precinct-4-villa-impression.webp", "Villa vision, Precinct 4", 702, 448);
const PRECINCT_5 = img("mgh-precinct-5-farmhouse-impression.webp", "Farmhouse pool vision, Precinct 5", 706, 448);
const PRECINCT_6 = img("mgh-precinct-6-resort-impression.webp", "Resort vision, Precinct 6", 1398, 892);
const LOCATION_MAP = img("mgh-location-map-lake-view-gt-road.webp", "Location map of Lake View and the GT Road land at MGH", 1344, 756);
const MALL = img("mgh-mall-impression.webp", "MGH Mall vision", 1460, 904);
const HIGH_STREET = img("mgh-high-street-impression.webp", "Commercial building vision", 1044, 588);
const BUSINESS_BAY = img("mgh-business-bay-impression.webp", "Evening on the water, from the MGH video", 1600, 948);
const APARTMENTS = img("mgh-apartments-impression.webp", "Apartment vision", 1600, 1068);
const FARMHOUSES = img("mgh-farmhouses-impression.webp", "Farmhouse vision", 1600, 1068);
const HOMES_ABOVE_WATER = img("mgh-lake-view-homes-above-water.webp", "Homes above the water", 1600, 900);
const ENTRANCE_GATE = img("mgh-entrance-gate.webp", "MGH entrance gate", 1600, 1600);
const HILLSIDE = img("mgh-hillside-villas.webp", "Villas on the hillside", 1600, 909);
const SUNSET = img("mgh-villas-sunset.webp", "Villas at sunset", 1600, 900);

const BLOCK_A_IMAGES = [LAKE_VIEW, PRECINCT_3, HOMES_HILLS];
const BLOCK_B_IMAGES = [
  PRECINCT_1, PRECINCT_2, PRECINCT_3, PRECINCT_4, PRECINCT_5, PRECINCT_6,
  LOCATION_MAP, MALL, HIGH_STREET, BUSINESS_BAY, APARTMENTS, FARMHOUSES,
  HOMES_ABOVE_WATER, ENTRANCE_GATE, HILLSIDE, SUNSET,
];

function ZoomImage({ image, images, open, contain }: {
  image: Img;
  images: Img[];
  open: (i: number) => void;
  contain?: boolean;
}) {
  const index = images.findIndex((i) => i.src === image.src);
  return (
    <button
      type="button"
      onClick={() => open(index)}
      className="block w-full text-left focus:outline-none focus:ring-2 focus:ring-anngan rounded-lg"
      aria-label={"Zoom photo: " + image.alt}
    >
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading="lazy"
        sizes="(max-width: 768px) 100vw, 50vw"
        className={
          contain
            ? "w-full h-auto rounded-lg object-contain bg-white border border-gray-200 p-2"
            : "w-full aspect-[16/10] rounded-lg object-cover bg-white border border-gray-200"
        }
      />
    </button>
  );
}

function WhatsAppButton({ href, children }: { href: string; children: string }) {
  return (
    <div className="flex gap-2 mt-3 flex-wrap">
      <a
        href={href}
        target="_blank"
        rel="noopener"
        className="bg-green-700 text-white px-4 py-2.5 rounded min-h-[48px] inline-flex items-center font-semibold"
      >
        {children}
      </a>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <Reveal>
      <section id={id} className="mt-8 scroll-mt-24">
        <h2 className="text-xl font-bold text-navy">{title}</h2>
        {children}
      </section>
    </Reveal>
  );
}

function FactsTable({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="mt-3 border border-gray-200 rounded-lg divide-y divide-gray-200 bg-white">
      {rows.map(([label, value]) => (
        <div key={label} className="grid grid-cols-3 gap-2 px-4 py-2 text-sm">
          <dt className="font-semibold text-navy">{label}</dt>
          <dd className="col-span-2">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function NoteCards({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 space-y-3">
      {items.map((item) => (
        <li key={item} className="border border-gray-200 rounded-lg p-3 bg-white">{item}</li>
      ))}
    </ul>
  );
}

type Card = {
  image: Img;
  title: string;
  lead?: string;
  text?: string;
  points?: string[];
  impression?: boolean;
};

function ImageCards({ cards, images, open }: {
  cards: Card[];
  images: Img[];
  open: (i: number) => void;
}) {
  return (
    <div className="grid gap-4 mt-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card) => (
        <div key={card.title} className="border border-gray-200 rounded-lg p-3 bg-white">
          <ZoomImage image={card.image} images={images} open={open} />
          <h3 className="font-bold text-navy mt-2">{card.title}</h3>
          {card.lead ? <p className="text-sm font-semibold mt-1">{card.lead}</p> : null}
          {card.text ? <p className="text-sm text-gray-600 mt-1">{card.text}</p> : null}
          {card.points ? (
            <ul className="mt-2 text-sm divide-y divide-gray-200">
              {card.points.map((point) => (
                <li key={point} className="py-2">{point}</li>
              ))}
            </ul>
          ) : null}
          {card.impression ? (
            <p className="text-xs text-gray-600 mt-2">Picture: Artist’s impression</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function StepCards({ steps, numbered }: { steps: [string, string][]; numbered?: boolean }) {
  const grid = (
    <div className="grid gap-4 mt-4 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map(([title, text], i) => (
        <div key={title} className="border border-gray-200 rounded-lg p-3 bg-white">
          <p className="font-semibold text-navy">{numbered ? `${i + 1}. ${title}` : title}</p>
          <p className="text-sm text-gray-600 mt-1">{text}</p>
        </div>
      ))}
    </div>
  );
  return grid;
}

const CLIPS = [
  { file: "mgh-clip-lake.mp4", marquee: "mgh-clip-lake-marquee.mp4", poster: "mgh-clip-lake-poster.webp", title: "The lake" },
  { file: "mgh-clip-entrance.mp4", marquee: "mgh-clip-entrance-marquee.mp4", poster: "mgh-clip-entrance-poster.webp", title: "The entrance" },
  { file: "mgh-clip-evening-water.mp4", marquee: "mgh-clip-evening-water-marquee.mp4", poster: "mgh-clip-evening-water-poster.webp", title: "Evenings by the water" },
  { file: "mgh-clip-hillside-villas.mp4", marquee: "mgh-clip-hillside-villas-marquee.mp4", poster: "mgh-clip-hillside-villas-poster.webp", title: "Hillside villas" },
  { file: "mgh-clip-villas-sunset.mp4", marquee: "mgh-clip-villas-sunset-marquee.mp4", poster: "mgh-clip-villas-sunset-poster.webp", title: "Villas at sunset" },
];

// Moving clip marquee, owner correction 31 Dec 2026: clips move in
// rotation and play, like the partner agencies marquee on the home
// page. The track holds two identical sets of the 5 clips and
// slides left by exactly half its own width, so clips leaving on
// the left re-enter on the right with no jump. Two sets are the
// minimum seamless count: one set is 1030px wide on phone and
// 1330px on desktop, wider than the page container at every
// breakpoint, so the second half always covers the screen.
// Smoothness fix 31 Dec 2026, owner reported sticking: copies
// cut from 20 to 10 and the strip plays lighter 360x640 encodes
// (full view keeps original quality), so the phone decodes about
// a quarter of the pixels per clip. All clips play muted, looped
// and inline. Tap opens full view with sound and controls. Motion
// pauses on hover, touch and focus, clips pause off-screen, and
// reduced motion stops both. Clean white stage matching the page
// and agencies section, no dark background.
function MghClipMarquee() {
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [touchPaused, setTouchPaused] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const resumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const motionPaused = touchPaused || reduced || openIndex !== null;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const seen = new IntersectionObserver(
      (entries) => setVisible(entries[0].isIntersecting),
      { threshold: 0.15 }
    );
    seen.observe(stage);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(motion.matches);
    const onMotion = () => setReduced(motion.matches);
    motion.addEventListener("change", onMotion);
    return () => {
      seen.disconnect();
      motion.removeEventListener("change", onMotion);
    };
  }, []);

  useEffect(() => {
    videoRefs.current.forEach((video) => {
      if (!video) return;
      if (visible && !reduced && openIndex === null) {
        video.play().catch(() => undefined);
      } else {
        video.pause();
      }
    });
  }, [visible, reduced, openIndex]);

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenIndex(null);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [openIndex]);

  // Two sets make two identical halves, so the -50% slide loops
  // seamlessly. Halving the copies halves the simultaneous video
  // decoders, the main cause of the sticking movement.
  const sets = [0, 1];

  return (
    <>
      <style>{`
        @keyframes mgh-clip-marquee {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(-50%, 0, 0); }
        }
        .mgh-clip-marquee-track {
          animation: mgh-clip-marquee 20s linear infinite;
          will-change: transform;
          backface-visibility: hidden;
        }
        .mgh-clip-marquee video {
          transform: translateZ(0);
          backface-visibility: hidden;
        }
        @media (min-width: 640px) {
          .mgh-clip-marquee-track { animation-duration: 26s; }
        }
        .mgh-clip-marquee:hover .mgh-clip-marquee-track,
        .mgh-clip-marquee:focus-within .mgh-clip-marquee-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .mgh-clip-marquee-track { animation: none; }
        }
      `}</style>
      <div
        ref={stageRef}
        className="mgh-clip-marquee relative mt-4 overflow-hidden bg-white py-2"
        onTouchStart={() => {
          if (resumeTimer.current) clearTimeout(resumeTimer.current);
          setTouchPaused(true);
        }}
        onTouchEnd={() => {
          resumeTimer.current = setTimeout(() => setTouchPaused(false), 2500);
        }}
      >
        <div
          className="mgh-clip-marquee-track relative flex w-max"
          style={motionPaused ? { animationPlayState: "paused" } : undefined}
          role="group"
          aria-label="MGH short clips, moving strip"
        >
          {sets.map((set) => (
            <div
              key={set}
              aria-hidden={set > 0}
              className="flex shrink-0 gap-4 pr-4"
            >
              {CLIPS.map((clip, i) => (
                <button
                  key={clip.file}
                  type="button"
                  tabIndex={set > 0 ? -1 : undefined}
                  onClick={() => setOpenIndex(i)}
                  aria-label={"Open clip with sound: " + clip.title}
                  className="group block w-[190px] shrink-0 rounded-2xl text-left focus:outline-none focus:ring-2 focus:ring-anngan sm:w-[250px]"
                >
                  <span className="relative block overflow-hidden rounded-2xl bg-black shadow-md ring-1 ring-slate-200 transition group-hover:ring-anngan">
                    <video
                      ref={(el) => {
                        videoRefs.current[set * CLIPS.length + i] = el;
                      }}
                      src={"/img/mgh/" + clip.marquee}
                      poster={"/img/mgh/" + clip.poster}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="auto"
                      aria-hidden="true"
                      className="block aspect-[9/16] w-full object-cover"
                    />
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-3 pb-3 pt-10">
                      <span className="block text-sm font-bold text-white">{clip.title}</span>
                      <span className="mt-0.5 block h-0.5 w-8 rounded bg-gold" />
                    </span>
                  </span>
                </button>
              ))}
            </div>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent"
        />
      </div>

      {openIndex !== null ? createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label={"Clip: " + CLIPS[openIndex].title}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setOpenIndex(null)}
        >
          <figure
            className="mx-auto"
            style={{ width: "min(420px, 92vw, calc(76vh * 0.5625))" }}
            onClick={(e) => e.stopPropagation()}
          >
            <video
              key={CLIPS[openIndex].file}
              src={"/img/mgh/" + CLIPS[openIndex].file}
              poster={"/img/mgh/" + CLIPS[openIndex].poster}
              controls
              autoPlay
              loop
              playsInline
              className="max-h-[80vh] w-full rounded-2xl bg-black shadow-2xl ring-1 ring-gold/60"
            />
            <figcaption className="mt-3 flex items-center justify-between gap-3">
              <span className="font-bold text-white">{CLIPS[openIndex].title}</span>
              <button
                type="button"
                autoFocus
                onClick={() => setOpenIndex(null)}
                aria-label="Close clip"
                className="min-h-[44px] rounded-full bg-anngan px-5 font-semibold text-white focus:outline-none focus:ring-2 focus:ring-gold"
              >
                Close
              </button>
            </figcaption>
          </figure>
        </div>,
        document.body
      ) : null}
    </>
  );
}

export function MghBlockA() {
  return (
    <GalleryLightbox images={BLOCK_A_IMAGES}>
      {(open) => (
        <Reveal>
          <section id="mgh-parts" className="mt-6 scroll-mt-24">
            <h2 className="text-xl font-bold text-navy">One project, three parts</h2>
            <p className="mt-3">MGH is not only on the lake. Know which part you are buying.</p>
            <ImageCards
              images={BLOCK_A_IMAGES}
              open={open}
              cards={[
                {
                  image: LAKE_VIEW,
                  title: "Lake View",
                  lead: "Precincts 1 and 2, on Mangla Lake.",
                  points: [
                    "Pakistan’s first lake view project",
                    "Sold out, with some plots on resale",
                    "Some commercial in Precinct 2, none in Precinct 1",
                    "On the ground, ready for possession",
                  ],
                },
                {
                  image: PRECINCT_3,
                  title: "GT Road",
                  lead: "Precincts 3, 4, 5 and 6, on the GT Road.",
                  points: [
                    "2.5 to 3 km of front on the GT Road",
                    "5 Marla, 10 Marla and 1 Kanal",
                    "Undeveloped land, sold at land cost. The picture is an artist’s impression",
                    "Covers Moza Bakrala and Moza Lehri",
                    "Plot locations expected in February 2027",
                  ],
                },
                {
                  image: HOMES_HILLS,
                  title: "Zamindar file",
                  lead: "A 5 Marla file for any part of MGH.",
                  points: [
                    "Issued to landowners who sold their land to MGH",
                    "Can be adjusted at Lake View, GT Road or commercial",
                    "Works under a 10% quota",
                    "The lowest price on our list",
                  ],
                },
              ]}
            />
          </section>
        </Reveal>
      )}
    </GalleryLightbox>
  );
}

export function MghBlockB() {
  return (
    <GalleryLightbox images={BLOCK_B_IMAGES}>
      {(open) => (
        <>
          <Section id="mgh-gt-road" title="A huge front on the GT Road">
            <p className="text-3xl font-bold text-navy mt-3">2.5 to 3 km</p>
            <p className="mt-3">After Lake View, this is the second strength of MGH. The land of Precincts 3 to 6 is one patch, with the GT Road at one end and the upcoming M-13 motorway at the other.</p>
            <NoteCards
              items={[
                "This land is not on the lake. It is Precincts 3 to 6, on the GT Road.",
                "It covers Moza Bakrala and Moza Lehri, near Al-Qadir University and Mian Jee Hotel.",
                "It is undeveloped today. Plot locations are expected in February 2027, and the balloting announcement a few days later.",
                "Your paper is an affidavit file. It must be in your name before the balloting, because open files do not enter it.",
                "You pay the full land cost with the file. After that only development charges remain, paid when possession is announced.",
              ]}
            />
            <WhatsAppButton href="https://wa.me/923008523399?text=Hi%20Anngan%2C%20please%20tell%20me%20about%20the%20GT%20Road%20land%20at%20MGH.">
              Ask about GT Road land
            </WhatsAppButton>
          </Section>

          <Section id="mgh-precincts" title="Two by the lake, four on the GT Road">
            <p className="mt-3">Only Precincts 1 and 2 are on Mangla Lake, and they are sold out. Precincts 3 to 6 are undeveloped land on the GT Road.</p>
            <ImageCards
              images={BLOCK_B_IMAGES}
              open={open}
              cards={[
                {
                  image: PRECINCT_1,
                  title: "Precinct 1",
                  lead: "Lake View. Sold out, resale only",
                  text: "Built villas and large plots, from 2 to 8 Kanal and 13 Kanal. There is no commercial here.",
                },
                {
                  image: PRECINCT_2,
                  title: "Precinct 2",
                  lead: "Lake View. Sold out, resale only",
                  text: "Residential plots from 5 Marla to 2 Kanal, and some commercial plots of 4 and 8 Marla.",
                  impression: true,
                },
                {
                  image: PRECINCT_3,
                  title: "Precinct 3",
                  lead: "GT Road. Undeveloped land",
                  text: "Undeveloped land today. Smart homes are planned.",
                  impression: true,
                },
                {
                  image: PRECINCT_4,
                  title: "Precinct 4",
                  lead: "GT Road. Undeveloped land",
                  text: "Undeveloped land today. Villas and modern houses are planned.",
                  impression: true,
                },
                {
                  image: PRECINCT_5,
                  title: "Precinct 5",
                  lead: "GT Road. Undeveloped land",
                  text: "Undeveloped land today. Designer farmhouses are planned.",
                  impression: true,
                },
                {
                  image: PRECINCT_6,
                  title: "Precinct 6",
                  lead: "GT Road. Undeveloped land",
                  text: "Undeveloped land today. A luxury resort is planned.",
                  impression: true,
                },
              ]}
            />
            <p className="text-sm text-gray-600 mt-2">Pictures of Precincts 2 to 6 are artist’s impressions, not finished buildings.</p>
          </Section>

          <Section id="mgh-location" title="How to reach us">
            <FactsTable
              rows={[
                ["Lake View", "Precincts 1 and 2, on Mangla Lake. 7 KM Mangla Gaddari Road, Mangla Cantt, Jhelum"],
                ["GT Road", "Precincts 3, 4, 5 and 6. The land covers Moza Bakrala and Moza Lehri, near Al-Qadir University and Mian Jee Hotel. It is not on the lake."],
                ["From Lahore", "200 km to Lake View"],
                ["From Islamabad", "100 km to Lake View. 35 minutes to Islamabad is projected once the Kharian–Islamabad Motorway opens."],
              ]}
            />
            <figure className="mt-4">
              <ZoomImage image={LOCATION_MAP} images={BLOCK_B_IMAGES} open={open} contain />
              <figcaption className="font-bold text-navy mt-2">The route by GT Road</figcaption>
            </figure>
          </Section>

          <Section id="mgh-zamindar" title="5 Marla Zamindar file">
            <p className="mt-3">The lowest price on our list. It can be adjusted in any MGH property, under a quota.</p>
            <NoteCards
              items={[
                "These files were issued in 2023 to landowners who sold their land to MGH.",
                "A file can be adjusted at Lake View, on the GT Road land or in commercial.",
                "There is a 10% quota: of every 100 plots given, 10 are for Zamindar files. This is written on the file paper.",
                "Serene Farms also accepts these files, merged towards a farmhouse.",
                "Ask us which plots it can be adjusted against today, before you pay.",
              ]}
            />
            <WhatsAppButton href="https://wa.me/923008523399?text=Hi%20Anngan%2C%20please%20tell%20me%20about%20the%205%20Marla%20Zamindar%20file%20at%20MGH.">
              Ask about the Zamindar file
            </WhatsAppButton>
          </Section>

          <Section id="mgh-price-guide" title="How each price works">
            <FactsTable
              rows={[
                ["Lake View plots", "Precincts 1 and 2 are sold out, so each plot belongs to an owner. We agree the price with that owner, and check which instalments are paid and which remain."],
                ["GT Road land", "You pay the full land cost with the affidavit file. Development charges are separate and are paid when possession is announced."],
                ["Zamindar file", "A 5 Marla file that can be adjusted in any MGH property, under a 10% quota."],
                ["Commercial", "Resale plots in Precinct 2, priced by each owner."],
              ]}
            />
            <h3 className="font-bold text-navy text-lg mt-6">Payment plan</h3>
            <p className="mt-3">For GT Road land and Zamindar files. The land has no instalments.</p>
            <div className="grid gap-4 mt-4 sm:grid-cols-3">
              <div className="border border-gray-200 rounded-lg p-3 bg-white">
                <h3 className="font-bold text-navy">Now</h3>
                <p className="text-sm text-gray-600 mt-1">Pay the full land cost and get your file.</p>
              </div>
              <div className="border border-gray-200 rounded-lg p-3 bg-white">
                <h3 className="font-bold text-navy">February 2027</h3>
                <p className="text-sm text-gray-600 mt-1">The location is announced. The balloting announcement follows soon after.</p>
              </div>
              <div className="border border-gray-200 rounded-lg p-3 bg-white">
                <h3 className="font-bold text-navy">At possession</h3>
                <p className="text-sm text-gray-600 mt-1">Pay the development charges, once possession is announced.</p>
              </div>
            </div>
            <WhatsAppButton href="https://wa.me/923008523399?text=Hi%20Anngan%2C%20please%20share%20today%E2%80%99s%20resale%20prices%20for%20Lake%20View%20and%20commercial%20plots%20at%20MGH.">
              Ask for resale prices
            </WhatsAppButton>
          </Section>

          <Section id="mgh-balloting" title="February 2027">
            <p className="mt-3">GT Road plot locations are expected, with the balloting announcement a few days later. These dates can change.</p>
            <h3 className="font-bold text-navy text-lg mt-6">Be ready for the balloting</h3>
            <StepCards
              steps={[
                ["Transfer early", "Open files do not enter the balloting. The file must be in your own name first."],
                ["Know the last day", "A file can be transferred up to the day before the balloting. Do not leave it that late."],
                ["Ask the fee", "Ask for the current transfer fee, and get it in writing."],
                ["Plan the rest", "Development charges are separate, and are paid when possession is announced."],
              ]}
            />
            <WhatsAppButton href="https://wa.me/923008523399?text=Hi%20Anngan%2C%20please%20update%20me%20about%20the%20GT%20Road%20balloting.">
              Tell me when it is announced
            </WhatsAppButton>
          </Section>

          <Section id="mgh-commercial" title="Commercial at MGH">
            <p className="mt-3">Some 4 Marla and 8 Marla plots are available in Precinct 2 at Lake View, ready for possession. There is no commercial in Precinct 1.</p>
            <p className="mt-3">Bring your own builder, open a franchise or run your own business. Every plot is resale, so the price is agreed with its owner.</p>
            <h3 className="font-bold text-navy text-lg mt-6">What is planned</h3>
            <p className="text-sm text-gray-600 mt-2">These are plans, and they can change.</p>
            <ImageCards
              images={BLOCK_B_IMAGES}
              open={open}
              cards={[
                { image: MALL, title: "MGH Mall", text: "A planned mall for shopping brands.", impression: true },
                { image: HIGH_STREET, title: "High Street Commercial", text: "Planned shops and offices along a high street.", impression: true },
                { image: BUSINESS_BAY, title: "Business Bay", text: "A planned business address.", impression: true },
              ]}
            />
            <h3 className="font-bold text-navy text-lg mt-6">Build with us on the GT Road</h3>
            <p className="mt-3">Commercial in the GT Road precincts comes next. We will invite investors, brands and franchises to build there.</p>
            <WhatsAppButton href="https://wa.me/923008523399?text=Hi%20Anngan%2C%20I%20am%20interested%20in%20the%20coming%20commercial%20on%20the%20GT%20Road%20at%20MGH.">
              Register your interest
            </WhatsAppButton>
          </Section>

          <Section id="mgh-planned-homes" title="Planned homes">
            <ImageCards
              images={BLOCK_B_IMAGES}
              open={open}
              cards={[
                { image: APARTMENTS, title: "Luxury apartments", text: "Modern amenities and wide views.", impression: true },
                { image: FARMHOUSES, title: "MGH farmhouses", text: "Quiet settings for rest, among green landscapes.", impression: true },
                { image: PRECINCT_3, title: "Smart homes", text: "Planned homes with AI and remote-control features, in Precinct 3.", impression: true },
              ]}
            />
            <p className="text-sm text-gray-600 mt-2">Ask which facilities are open today and which are planned.</p>
          </Section>

          <Section id="mgh-pictures" title="Lake View in pictures">
            <div className="grid gap-4 mt-4 sm:grid-cols-2">
              {[
                [HOMES_ABOVE_WATER, "Homes above the water"],
                [ENTRANCE_GATE, "MGH entrance gate"],
                [HILLSIDE, "Villas on the hillside"],
                [SUNSET, "Villas at sunset"],
              ].map(([image, caption]) => (
                <figure key={caption as string}>
                  <ZoomImage image={image as Img} images={BLOCK_B_IMAGES} open={open} />
                  <figcaption className="font-bold text-navy mt-2">{caption as string}</figcaption>
                </figure>
              ))}
            </div>
            <h3 className="font-bold text-navy text-lg mt-6">Short clips from the MGH video</h3>
            <MghClipMarquee />
          </Section>

          <Section id="mgh-how-to-buy" title="How to buy">
            <p className="mt-3">Four steps, and what to check before you pay.</p>
            <StepCards
              numbered
              steps={[
                ["Choose", "Pick a plot or land size here and send it to us on WhatsApp."],
                ["Visit", "See the site at Mangla and the exact plot, if it is ready."],
                ["Verify", "Check the file or plot number with the MGH office."],
                ["Transfer", "Get price, charges and terms in writing, then pay and transfer."],
              ]}
            />
          </Section>

          <Section id="mgh-overseas" title="Buy from abroad">
            <p className="mt-3">For Pakistanis in the UK, UAE, USA and everywhere else who want a plot back home.</p>
            <StepCards
              numbered
              steps={[
                ["Choose", "Pick a plot or land size here and send it to us on WhatsApp."],
                ["Look", "Book a video call. Ask us to show you the site and the papers."],
                ["Verify", "Check the file or plot number with the MGH office before you pay."],
                ["Sign", "Travel to sign, or give someone you trust a power of attorney attested at your Pakistani embassy or consulate."],
              ]}
            />
            <h3 className="font-bold text-navy text-lg mt-6">Papers to have ready</h3>
            <p className="text-sm text-gray-600 mt-2">Confirm the full list with the MGH office before you pay.</p>
            <FactsTable
              rows={[
                ["CNIC, NICOP or POC", "Your Pakistani identity card, front and back."],
                ["Passport", "A copy of the page with your photo."],
                ["Power of attorney", "Only if someone in Pakistan will sign for you. Ask your embassy or consulate for its rules and fees."],
                ["Bank record", "Pay through a bank and keep the receipt for every transfer."],
              ]}
            />
          </Section>

          <Section id="mgh-questions" title="Before you buy">
            <div className="mt-3 space-y-3">
              {[
                ["Is all of MGH on the lake?", "No. Only Precincts 1 and 2 are on Mangla Lake. Precincts 3 to 6 are on the GT Road."],
                ["Can I still buy at Lake View?", "Precincts 1 and 2 are sold out. Some plots come up for resale, and Precinct 2 has some commercial available. There is no commercial in Precinct 1."],
                ["What is GT Road land?", "Precincts 3 to 6. It is one patch between the GT Road and the upcoming M-13 motorway, with 2.5 to 3 km of front on the GT Road. It is undeveloped land, sold at land cost in 5 Marla, 10 Marla and 1 Kanal. Your paper is an affidavit file, and the plot location is given later."],
                ["What are the prices?", "A 5 Marla Zamindar file is Rs 850,000. GT Road land is Rs 950,000 for 5 Marla, Rs 1,750,000 for 10 Marla and Rs 2,760,000 for 1 Kanal. Development charges are separate. Lake View prices are agreed with each owner."],
                ["What should I check before paying?", "Check the file or plot with the MGH office. Ask to see the land papers. Get price, charges and transfer terms in writing."],
                ["When is the balloting?", "GT Road plot locations are expected in February 2027, and the balloting announcement a few days later. These dates can change."],
                ["What is an open file?", "A file that is not yet transferred into the buyer’s name. Open files do not enter the balloting. A file can be transferred up to the day before it, so do it early."],
                ["What is a Zamindar file?", "A 5 Marla file issued in 2023 to landowners who sold their land to MGH. It can be adjusted in any MGH property, including commercial, under a 10% quota: of every 100 plots given, 10 are for these files."],
                ["When do I pay development charges?", "On GT Road land they are separate from the land cost, and are paid when possession is announced."],
                ["Where is MGH?", "Lake View is at 7 KM Mangla Gaddari Road, Mangla Cantt, Jhelum. The GT Road land covers Moza Bakrala and Moza Lehri, near Al-Qadir University and Mian Jee Hotel."],
              ].map(([question, answer]) => (
                <details key={question} className="border border-gray-200 rounded-lg p-3 bg-white">
                  <summary className="font-semibold text-navy cursor-pointer">{question}</summary>
                  <p className="mt-2">{answer}</p>
                </details>
              ))}
            </div>
          </Section>
        </>
      )}
    </GalleryLightbox>
  );
}
