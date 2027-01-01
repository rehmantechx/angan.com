// Gallery media inventory, restructured 31 Dec 2026 (owner order).
// Every item has an explicit kind: Photo, Plan, Map, Document or
// Video. Categories: MGH, DHA, Kashmir Modern City, Pak China and
// Al Ghani. Sources are existing site media plus the legal intake
// in ~/workspace/angan-media-intake (Wikimedia Commons photos with
// exact credit below, official DHA maps already published in the
// DHA hub, official developer media). No AI images, no scraped or
// watermarked images, no renders shown as photos. Crops of the
// same photo are deduped: one copy per scene. Serene Farm Houses
// stays out (removed 4 Dec 2026, not resurrected). The Al Ghani
// hero banner is a CGI render, so it is not a gallery Photo; it
// stays on the project page and card. Pak China has zero legal
// media, so its section is an honest media coming soon note. No
// real Affidavit MGH document exists in the repo or intake, so
// only the Zamindar File letter is a Document and the affidavit
// gets an honest coming soon note.
import { PROJECT_DETAILS } from "./projectDetails";
import { DHA_AUTHORITIES } from "./dha";

export type GalleryKind = "Photo" | "Plan" | "Map" | "Document" | "Video";
export type GalleryCategoryId = "mgh" | "dha" | "kashmir" | "pak-china" | "al-ghani";

export type GalleryItem = {
  kind: GalleryKind;
  caption: string;
  // Image src for Photo, Plan, Map and Document items.
  src?: string;
  // Video file and poster for Video items.
  videoSrc?: string;
  poster?: string;
  // True only for clips that must stay silent in the player.
  // Speech clips leave this unset so tap-to-play keeps sound.
  muted?: boolean;
  // Portrait phone video: shown tall, never cropped to 16:10.
  portrait?: boolean;
  // Attribution or source line shown under the caption.
  credit?: string;
  creditHref?: string;
};

export type GalleryCategory = {
  id: GalleryCategoryId;
  name: string;
  location: string;
  projectHref?: string;
  projectLabel?: string;
  items: GalleryItem[];
  // Honest notes for kinds with no real media yet, shown when the
  // kind filter is All or that kind.
  emptyNotes: { kind: GalleryKind; text: string }[];
};

export const GALLERY_KINDS: GalleryKind[] = ["Photo", "Plan", "Map", "Document", "Video"];

const photoSrc = (f: string) => (f.startsWith("http") ? f : `/img/${f}`);

// Existing project media, classified by file. Anything not named
// here is a Photo. The Al Ghani hero banner is a render and is
// excluded from the gallery entirely.
const KIND_BY_FILE: Record<string, GalleryKind> = {
  "mgh-map.jpg": "Map",
  "mgh-zamindar-file.jpg": "Document",
  "alghani-anngan.jpg": "Map",
  "kmc-map.jpg": "Plan",
};
const EXCLUDED_FILES = new Set(["alghani-hero.jpeg"]);

function projectItems(projectId: string): GalleryItem[] {
  return (PROJECT_DETAILS[projectId]?.photos ?? [])
    .filter((ph) => !EXCLUDED_FILES.has(ph.file))
    .map((ph) => ({
      kind: KIND_BY_FILE[ph.file] ?? (ph.caption.toLowerCase().includes("plan") ? "Plan" : "Photo"),
      caption: ph.caption,
      src: photoSrc(ph.file),
    }));
}

const wiki = (author: string, license: string, file: string) => ({
  credit: `Photo: ${author}, ${license}, via Wikimedia Commons (resized)`,
  creditHref: `https://commons.wikimedia.org/wiki/File:${file}`,
});

const MGH_INTAKE: GalleryItem[] = [
  { kind: "Photo", caption: "MGH lake peninsula, aerial", src: "/img/gallery/mgh-lake-peninsula-aerial.jpg", credit: "Source: MGH Pakistan" },
  { kind: "Photo", caption: "Lake villas and road, aerial", src: "/img/gallery/mgh-lake-villas-road-aerial.jpg", credit: "Source: MGH Pakistan" },
  { kind: "Photo", caption: "Mangla Dam shoreline", src: "/img/gallery/mangla-dam-shoreline.jpg", ...wiki("Saaeed", "CC BY-SA 3.0", "Mangla_Dam.JPG") },
  { kind: "Photo", caption: "Mangla reservoir panorama", src: "/img/gallery/mangla-reservoir-panorama.jpg", ...wiki("Isahmed", "CC BY 3.0", "Mangla-Panorama.jpg") },
  { kind: "Photo", caption: "Mangla Bridge", src: "/img/gallery/mangla-bridge.jpg", ...wiki("Skazimr at English Wikipedia", "CC BY-SA 3.0", "ManglaDamManglaBridge.jpg") },
  { kind: "Photo", caption: "Mangla reservoir viewpoint", src: "/img/gallery/mangla-reservoir-viewpoint.jpg", credit: "Photo: Bezerk86, public domain, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Mangladam.JPG" },
  { kind: "Map", caption: "MGH location map, Lake View and GT Road", src: "/img/mgh/mgh-location-map-lake-view-gt-road.webp", credit: "Source: MGH Pakistan" },
];

// The five MGH clips already on the project page, one copy each,
// playable muted with no preload so the gallery stays light.
const MGH_VIDEOS: GalleryItem[] = [
  { kind: "Video", caption: "The lake", videoSrc: "/img/mgh/mgh-clip-lake.mp4", poster: "/img/mgh/mgh-clip-lake-poster.webp", muted: true },
  { kind: "Video", caption: "The entrance", videoSrc: "/img/mgh/mgh-clip-entrance.mp4", poster: "/img/mgh/mgh-clip-entrance-poster.webp", muted: true },
  { kind: "Video", caption: "Evenings by the water", videoSrc: "/img/mgh/mgh-clip-evening-water.mp4", poster: "/img/mgh/mgh-clip-evening-water-poster.webp", muted: true },
  { kind: "Video", caption: "Hillside villas", videoSrc: "/img/mgh/mgh-clip-hillside-villas.mp4", poster: "/img/mgh/mgh-clip-hillside-villas-poster.webp", muted: true },
  { kind: "Video", caption: "Villas at sunset", videoSrc: "/img/mgh/mgh-clip-villas-sunset.mp4", poster: "/img/mgh/mgh-clip-villas-sunset-poster.webp", muted: true },
];

// Owner-supplied team media, 1 Jan 2027 (PDF item 2), quality
// gated: only the sharp, stable, clear-face items from the batch
// are published. Speech clips keep their sound on tap-to-play;
// the two meeting clips had background music only, so their
// audio track was removed and the video is unchanged.
const OWNER_TEAM_PHOTOS: GalleryItem[] = [
  { kind: "Photo", caption: "Team group photo inside the MGH office", src: "/img/gallery/team/mgh-office-group-inside.jpg", credit: "Photo: Anngan team" },
  { kind: "Photo", caption: "Team group photo at the office entrance", src: "/img/gallery/team/mgh-office-group-entrance.jpg", credit: "Photo: Anngan team" },
];

const OWNER_TEAM_VIDEOS: GalleryItem[] = [
  { kind: "Video", caption: "Address from the office desk", videoSrc: "/img/gallery/team/office-address.mp4", poster: "/img/gallery/team/office-address-poster.webp", portrait: true, credit: "Speech audio. Tap play for sound." },
  { kind: "Video", caption: "Team address at the MGH office", videoSrc: "/img/gallery/team/mgh-office-team-address.mp4", poster: "/img/gallery/team/mgh-office-team-address-poster.webp", portrait: true, credit: "Speech audio. Tap play for sound." },
  { kind: "Video", caption: "Meeting around the conference table", videoSrc: "/img/gallery/team/conference-table-meeting.mp4", poster: "/img/gallery/team/conference-table-meeting-poster.webp", portrait: true, muted: true, credit: "Muted clip. Tap play." },
  { kind: "Video", caption: "Office meeting", videoSrc: "/img/gallery/team/office-meeting.mp4", poster: "/img/gallery/team/office-meeting-poster.webp", portrait: true, muted: true, credit: "Muted clip. Tap play." },
];

const DHA_PHOTOS: GalleryItem[] = [
  { kind: "Photo", caption: "AKD Towers, DHA Karachi", src: "/img/gallery/dha-karachi-akd-towers.jpg", ...wiki("King Eliot", "CC BY-SA 4.0", "AKD_Towers_Karachi.jpg") },
  { kind: "Photo", caption: "DHA Phase 8, Karachi", src: "/img/dha/dha-karachi-phase-8.jpg", credit: "Photo: King Eliot, CC BY-SA 4.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:DHA_Phase_8_Karachi.jpg" },
  { kind: "Photo", caption: "Marina towers under construction, DHA Phase 8 Karachi, 2022", src: "/img/gallery/dha-karachi-marina-towers.jpg", ...wiki("King Eliot", "CC BY-SA 4.0", "Marina_Tower_DHA8_Karachi.jpg") },
  { kind: "Photo", caption: "Mosque in DHA, Karachi", src: "/img/gallery/dha-karachi-mosque.jpg", ...wiki("Saki", "CC BY-SA 3.0", "Mosque_in_DHA,_Karachi.JPG") },
  { kind: "Photo", caption: "Nisar Shaheed Park, DHA Karachi", src: "/img/gallery/dha-karachi-nisar-shaheed-park.jpg", credit: "Photo: Crosji, CC0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Nisar_Shaheed_Park.jpg" },
  { kind: "Photo", caption: "Masjid-e-Tooba, DHA Karachi", src: "/img/gallery/dha-karachi-tooba-mosque.jpg", ...wiki("Muhammad Saqib Khan", "CC BY-SA 3.0", "Tooba_Mosque-3.jpg") },
  { kind: "Photo", caption: "School Chowk, DHA Phase V, Lahore", src: "/img/dha/dha-lahore-phase-5.jpg", credit: "Photo: Shaguftakarim, CC BY-SA 4.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:School_Square_in_Lahore.jpg" },
  { kind: "Photo", caption: "Rising Sun Institute, DHA Campus Lahore", src: "/img/gallery/dha-lahore-rising-sun-institute.jpg", ...wiki("Farooqalifarooq", "CC BY-SA 4.0", "Rising_Sun_Institute_for_Special_Children_DHA_Campus_Lahore.jpg") },
  { kind: "Photo", caption: "World Trade Centre and DHA Islamabad", src: "/img/dha/dha-islamabad.jpg", credit: "Photo: Sizzling hnny, CC BY-SA 3.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:World_trade_Centre_and_Defence_Housing_Authority_in_Islamabad.jpg" },
  // CITY LANDMARKS 1 Jan 2027: real freely licensed city photos
  // for the DHA authorities with no DHA photo yet, labelled as
  // city photos, never as the DHA itself.
  { kind: "Photo", caption: "Tomb of Shah Rukn-e-Alam, Multan (city photo)", src: "/img/dha/city-multan.jpg", credit: "Photo: Junaidshah11, CC BY-SA 4.0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Tomb_of_Shah_Rukn-e-Alam_in_Multan_PK_1.jpg" },
  { kind: "Photo", caption: "Gujranwala flyover at dusk (city photo)", src: "/img/dha/city-gujranwala.jpg", credit: "Photo: Faraz Ishfaq Shah, CC BY-SA 4.0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Gujranwala_flyover.jpg" },
  { kind: "Photo", caption: "Noor Mahal, Bahawalpur (city photo)", src: "/img/dha/city-bahawalpur.jpg", credit: "Photo: Muhammad Ashar, CC BY-SA 3.0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Front_Elevation_of_Noor_Mahal.jpg" },
  { kind: "Photo", caption: "Islamia College, Peshawar (city photo)", src: "/img/dha/city-peshawar.jpg", credit: "Photo: Zafarmaini, CC BY-SA 4.0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Islamia_College_Peshawar_(Public_Sector_University),_Khyber_Pakhtunkhwa,_Pakistan_cropped.jpg" },
  { kind: "Photo", caption: "Hanna Lake near Quetta (city photo)", src: "/img/dha/city-quetta.jpg", credit: "Photo: Aysafaran, CC BY-SA 4.0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Hanna_Lake_Quetta.jpg" },
];

// Official DHA maps already published in the DHA hub, reused here
// as Map kind. The full readable sheets stay in the DHA hub.
const DHA_MAPS: GalleryItem[] = DHA_AUTHORITIES.flatMap((a) =>
  a.maps.map((m) => ({
    kind: "Map" as GalleryKind,
    caption: `${a.name}, ${m.label}`,
    src: m.src,
    credit: `Official map: ${a.name}`,
  }))
);

const AL_GHANI_INTAKE: GalleryItem[] = [
  { kind: "Plan", caption: "Awami 3 Marla payment plan", src: "/img/gallery/alghani-awami-3-marla-payment-plan.jpg", credit: "Source: Al Ghani Developers" },
  { kind: "Plan", caption: "Awami 5 Marla payment plan", src: "/img/gallery/alghani-awami-5-marla-payment-plan.jpg", credit: "Source: Al Ghani Developers" },
  { kind: "Plan", caption: "Square Avenue payment plan and location", src: "/img/gallery/alghani-square-avenue-payment-plan.jpg", credit: "Source: Al Ghani Developers" },
  { kind: "Plan", caption: "Zavia Precinct payment plan", src: "/img/gallery/alghani-zavia-payment-plan.jpg", credit: "Source: Al Ghani Developers" },
  { kind: "Map", caption: "Zavia Precinct amenities and location map", src: "/img/gallery/alghani-zavia-location-map.jpg", credit: "Source: Al Ghani Developers" },
];

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  {
    id: "mgh",
    name: "MGH",
    location: "MGH Pakistan, Mangla",
    projectHref: "/projects/proj-1",
    projectLabel: "View MGH project",
    items: [...OWNER_TEAM_PHOTOS, ...projectItems("proj-1"), ...MGH_INTAKE, ...OWNER_TEAM_VIDEOS, ...MGH_VIDEOS],
    emptyNotes: [
      { kind: "Document", text: "Affidavit MGH document media coming soon. No verified affidavit document is published yet." },
    ],
  },
  {
    id: "dha",
    name: "DHA",
    location: "DHA Karachi, Lahore, Islamabad-Rawalpindi, Multan, Bahawalpur, Gujranwala, Peshawar and Quetta",
    projectHref: "/dha",
    projectLabel: "Open the DHA hub",
    items: [...DHA_PHOTOS, ...DHA_MAPS],
    emptyNotes: [],
  },
  {
    id: "kashmir",
    name: "Kashmir Modern City",
    location: "Mirpur, Kashmir",
    projectHref: "/projects/proj-7",
    projectLabel: "View Kashmir Modern City project",
    items: projectItems("proj-7"),
    emptyNotes: [],
  },
  {
    id: "pak-china",
    name: "Pak China",
    location: "Pak China Grain Market, Multan",
    projectHref: "/projects/proj-6",
    projectLabel: "View Pak China project",
    items: projectItems("proj-6"),
    emptyNotes: [
      { kind: "Photo", text: "Media coming soon. No verified Pak China photos, plans or maps are published yet." },
    ],
  },
  {
    id: "al-ghani",
    name: "Al Ghani",
    location: "Al Ghani Garden Phase 7, Lahore",
    projectHref: "/projects/proj-3",
    projectLabel: "View Al Ghani project",
    items: [...projectItems("proj-3"), ...AL_GHANI_INTAKE],
    emptyNotes: [
      { kind: "Photo", text: "Site photos coming soon. No verified real site photo is published yet, so only plans and maps are shown." },
    ],
  },
];
