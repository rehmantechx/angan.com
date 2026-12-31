// DHA area guide data, added 31 Dec 2026 on the owner order.
// Verified facts only, from the 31 Dec 2026 audit research against
// each official DHA authority website. Source URL per authority is
// in sourceUrl and shown on the page. No prices, no availability
// claims, no invented plots anywhere in this file. Unconfirmed
// phases are labelled unconfirmed and never shown as launched.
// Maps are web-optimized copies of official authority map files,
// each labelled with its source on the page. DHA Mangla and DHA
// Hyderabad are excluded: neither is a verified authority. MGH
// Pakistan at Mangla is a private project, never DHA.
export type DhaMap = { label: string; src: string; w: number; h: number };
export type DhaPhase = { name: string; note?: string; unconfirmed?: boolean };
export type DhaAuthority = {
  slug: string;
  name: string;
  city: string;
  tagline: string;
  facts: string[];
  phases: DhaPhase[];
  maps: DhaMap[];
  // Official external map viewer links, used where the authority
  // publishes maps only inside its own viewer (DHA Multan).
  viewerLinks?: { label: string; href: string }[];
  photo?: { src: string; w: number; h: number; alt: string; credit: string; creditHref: string };
  sourceName: string;
  sourceUrl: string;
  mapsNote: string;
  warning?: string;
  guideHref?: string;
};

export const DHA_AUTHORITIES: DhaAuthority[] = [
  {
    slug: "lahore",
    name: "DHA Lahore",
    city: "Lahore",
    tagline: "Phases I to IX, Rahbar and EME. Official maps below.",
    facts: [
      "Official maps cover Phases I to IX, including IX Town and IX Prism.",
      "Rahbar is Phase XI. EME is Phase XII.",
      "Phase X and Phase XIII have no official map and no possession section. Treat them as file-stage and unconfirmed.",
    ],
    phases: [
      { name: "Phase I" }, { name: "Phase II" }, { name: "Phase III" },
      { name: "Phase IV" }, { name: "Phase V" }, { name: "Phase VI" },
      { name: "Phase VII" }, { name: "Phase VIII" },
      { name: "Phase IX Town" }, { name: "Phase IX Prism" },
      { name: "Phase X", note: "No official map. File-stage, unconfirmed.", unconfirmed: true },
      { name: "Phase XI Rahbar" }, { name: "Phase XII EME" },
      { name: "Phase XIII", note: "No official map. Unconfirmed.", unconfirmed: true },
    ],
    maps: [
      { label: "Phase I", src: "/img/dha-maps/lahore/phase-1.jpg", w: 2200, h: 1650 },
      { label: "Phase II", src: "/img/dha-maps/lahore/phase-2.jpg", w: 2200, h: 1650 },
      { label: "Phase III", src: "/img/dha-maps/lahore/phase-3.jpg", w: 2200, h: 1650 },
      { label: "Phase IV", src: "/img/dha-maps/lahore/phase-4.jpg", w: 2200, h: 1654 },
      { label: "Phase V", src: "/img/dha-maps/lahore/phase-5.jpg", w: 2200, h: 1650 },
      { label: "Phase VI", src: "/img/dha-maps/lahore/phase-6.jpg", w: 2200, h: 1650 },
      { label: "Phase VII", src: "/img/dha-maps/lahore/phase-7.jpg", w: 2200, h: 1654 },
      { label: "Phase VII Sector Y", src: "/img/dha-maps/lahore/phase-7-sector-y.jpg", w: 2200, h: 1650 },
      { label: "Phase VIII", src: "/img/dha-maps/lahore/phase-8.jpg", w: 2200, h: 1650 },
      { label: "Phase VIII Sector Z (IVY Green)", src: "/img/dha-maps/lahore/phase-8-sector-z.jpg", w: 1650, h: 2200 },
      { label: "Phase VIII Commercial Broadway", src: "/img/dha-maps/lahore/phase-8-commercial-broadway.jpg", w: 2200, h: 1650 },
      { label: "Phase VIII Ex Air Avenue", src: "/img/dha-maps/lahore/phase-8-ex-air-avenue.jpg", w: 2200, h: 1650 },
      { label: "Phase VIII Ex Park View", src: "/img/dha-maps/lahore/phase-8-ex-park-view.jpg", w: 1654, h: 2200 },
      { label: "Phase IX Town", src: "/img/dha-maps/lahore/phase-9-town.jpg", w: 2200, h: 1650 },
      { label: "Phase IX Prism", src: "/img/dha-maps/lahore/phase-9-prism.jpg", w: 2200, h: 1650 },
      { label: "Phase XI Rahbar Sectors I to III", src: "/img/dha-maps/lahore/phase-11-rahbar-1-3.jpg", w: 2200, h: 1650 },
      { label: "Phase XI Rahbar Sector IV", src: "/img/dha-maps/lahore/phase-11-rahbar-4.jpg", w: 1650, h: 2200 },
      { label: "Phase XI Rahbar Sector V", src: "/img/dha-maps/lahore/phase-11-rahbar-5.jpg", w: 1654, h: 2200 },
      { label: "Phase XII EME", src: "/img/dha-maps/lahore/phase-12-eme.jpg", w: 2200, h: 1650 },
    ],
    photo: { src: "/img/dha/dha-lahore-phase-5.jpg", w: 1600, h: 1068, alt: "School Chowk monument, DHA Phase V, Lahore", credit: "Photo: Shaguftakarim, CC BY-SA 4.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:School_Square_in_Lahore.jpg" },
    sourceName: "official DHA Lahore website",
    sourceUrl: "https://dhalahore.org/dha-phases-maps/",
    mapsNote: "19 official maps. Phase X and Phase XIII have no official map, so no map is shown for them. Tap a map to open it full size, then pinch to zoom.",
    guideHref: "/societies/dha-lahore",
  },
  {
    slug: "karachi",
    name: "DHA Karachi",
    city: "Karachi",
    tagline: "Phases I, II, IV, V, VI, VII and VIII, plus DHA City Karachi.",
    facts: [
      "Official phase list: I, II, IV, V, VI, VII and VIII, plus extensions. There is no Phase III in the official list.",
      "Phase VIII is partly developing.",
      "DHA City Karachi is a sub-project with a 16-sector master plan.",
    ],
    phases: [
      { name: "Phase I" }, { name: "Phase II and Extension" },
      { name: "Phase IV" }, { name: "Phase V and Extension" },
      { name: "Phase VI" }, { name: "Phase VII and Extension" },
      { name: "Phase VIII", note: "Partly developing." },
      { name: "DHA City Karachi", note: "Sub-project, 16-sector master plan." },
    ],
    maps: [
      { label: "Phase I", src: "/img/dha-maps/karachi/phase-1.jpg", w: 2200, h: 1556 },
      { label: "Phase II and Extension", src: "/img/dha-maps/karachi/phase-2-ext.jpg", w: 2200, h: 1556 },
      { label: "Phase IV", src: "/img/dha-maps/karachi/phase-4.jpg", w: 2200, h: 1556 },
      { label: "Phase V and Extension", src: "/img/dha-maps/karachi/phase-5.jpg", w: 2200, h: 1556 },
      { label: "Phase VI", src: "/img/dha-maps/karachi/phase-6.jpg", w: 1554, h: 2200 },
      { label: "Phase VII and Extension", src: "/img/dha-maps/karachi/phase-7-ext.jpg", w: 2200, h: 1556 },
      { label: "Phase VIII", src: "/img/dha-maps/karachi/phase-8.jpg", w: 2200, h: 1556 },
    ],
    photo: { src: "/img/dha/dha-karachi-phase-8.jpg", w: 1600, h: 1051, alt: "DHA Phase 8, Karachi", credit: "Photo: King Eliot, CC BY-SA 4.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:DHA_Phase_8_Karachi.jpg" },
    sourceName: "official DHA Karachi website",
    sourceUrl: "https://www.dhakarachi.org/dha-karachi-maps/",
    mapsNote: "7 official guide maps. Tap a map to open it full size, then pinch to zoom.",
  },
  {
    slug: "islamabad-rawalpindi",
    name: "DHA Islamabad-Rawalpindi",
    city: "Islamabad and Rawalpindi",
    tagline: "Phases I to VII. Official site linked, no map files published.",
    facts: [
      "Phases I to VII are verified. Phase VII is the former DHA Valley.",
      "Margalla Enclave is a CDA and DHA joint venture.",
      "The authority publishes no downloadable phase map files, so no map is hosted here. Use the official website link below.",
    ],
    phases: [
      { name: "Phase I" }, { name: "Phase II" }, { name: "Phase III" },
      { name: "Phase IV" }, { name: "Phase V" }, { name: "Phase VI" },
      { name: "Phase VII", note: "Former DHA Valley." },
      { name: "Margalla Enclave", note: "CDA and DHA joint venture." },
      { name: "Phase VIII and IX", note: "Unconfirmed. Not shown as launched.", unconfirmed: true },
      { name: "Gandhara", note: "Reported not launched. Unauthorised file sales reported in 2026. Do not buy files for it.", unconfirmed: true },
    ],
    maps: [],
    photo: { src: "/img/dha/dha-islamabad.jpg", w: 800, h: 535, alt: "World Trade Centre and Defence Housing Authority building, Islamabad", credit: "Photo: Sizzling hnny, CC BY-SA 3.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:World_trade_Centre_and_Defence_Housing_Authority_in_Islamabad.jpg" },
    sourceName: "official DHA Islamabad-Rawalpindi website",
    sourceUrl: "https://www.dhai-r.com.pk/",
    mapsNote: "No official map files are published by this authority. Check the official website for current phase information.",
    warning: "Warning: unauthorised file sales for unlaunched names were reported in 2026. Verify any file with the DHA office before paying.",
  },
  {
    slug: "multan",
    name: "DHA Multan",
    city: "Multan",
    tagline: "Phase I sectors, Villas, Rumanza and Education City. Official map viewer linked.",
    facts: [
      "Mainly Phase I lettered sectors, plus DHA Villas, Rumanza, business districts and Education City.",
      "Sector maps open in the official DHA Multan viewer. Tap a sector below to open its official map.",
    ],
    phases: [
      { name: "Phase I sectors" }, { name: "DHA Villas" },
      { name: "Rumanza" }, { name: "Education City" },
      { name: "Business districts" },
    ],
    maps: [],
    viewerLinks: [
      { label: "Master Plan", href: "https://eapp.dhamultan.org/Maps/map.php?type=bWFzdGVy" },
      { label: "Education City", href: "https://eapp.dhamultan.org/Maps/map.php?type=RWR1Y2F0aW9u" },
      { label: "DHA Villas", href: "https://eapp.dhamultan.org/Maps/map.php?type=VmlsbGFz" },
      { label: "Rumanza Golf Community", href: "https://eapp.dhamultan.org/Maps/map.php?type=UnVtYW56YQ==" },
      { label: "CBS", href: "https://eapp.dhamultan.org/Maps/map.php?type=Q0JT" },
      { label: "SBD", href: "https://eapp.dhamultan.org/Maps/map.php?type=U0JE" },
      { label: "Farmhouses", href: "https://eapp.dhamultan.org/Maps/map.php?type=RmFybWhvdXNlcw==" },
      { label: "Premium Homes", href: "https://eapp.dhamultan.org/Maps/map.php?type=UHJlbWl1bQ==" },
      { label: "Sector A", href: "https://eapp.dhamultan.org/Maps/map.php?type=YQ==" },
      { label: "Sector B1", href: "https://eapp.dhamultan.org/Maps/map.php?type=YjE=" },
      { label: "Sector C", href: "https://eapp.dhamultan.org/Maps/map.php?type=Yw==" },
      { label: "Sector D", href: "https://eapp.dhamultan.org/Maps/map.php?type=ZA==" },
      { label: "Sector E", href: "https://eapp.dhamultan.org/Maps/map.php?type=ZQ==" },
      { label: "Sectors E1 and E2", href: "https://eapp.dhamultan.org/Maps/map.php?type=ZTEmZTI=" },
      { label: "Sector F", href: "https://eapp.dhamultan.org/Maps/map.php?type=Zg==" },
      { label: "Sector G", href: "https://eapp.dhamultan.org/Maps/map.php?type=Zw==" },
      { label: "Sector H", href: "https://eapp.dhamultan.org/Maps/map.php?type=aA==" },
      { label: "Sector I", href: "https://eapp.dhamultan.org/Maps/map.php?type=aQ==" },
      { label: "Sector K", href: "https://eapp.dhamultan.org/Maps/map.php?type=aw==" },
      { label: "Sector L", href: "https://eapp.dhamultan.org/Maps/map.php?type=bA==" },
      { label: "Sector M", href: "https://eapp.dhamultan.org/Maps/map.php?type=bQ==" },
      { label: "Sector N", href: "https://eapp.dhamultan.org/Maps/map.php?type=bg==" },
      { label: "Sector O", href: "https://eapp.dhamultan.org/Maps/map.php?type=bw==" },
      { label: "Sector P", href: "https://eapp.dhamultan.org/Maps/map.php?type=cA==" },
      { label: "Sector Q", href: "https://eapp.dhamultan.org/Maps/map.php?type=cQ==" },
      { label: "Sector R", href: "https://eapp.dhamultan.org/Maps/map.php?type=cg==" },
      { label: "Sector S", href: "https://eapp.dhamultan.org/Maps/map.php?type=cw==" },
      { label: "Sector T", href: "https://eapp.dhamultan.org/Maps/map.php?type=dA==" },
      { label: "Sector U", href: "https://eapp.dhamultan.org/Maps/map.php?type=dQ==" },
      { label: "Sector V", href: "https://eapp.dhamultan.org/Maps/map.php?type=dg==" },
      { label: "Sector W1", href: "https://eapp.dhamultan.org/Maps/map.php?type=dzE=" },
      { label: "Sector W2", href: "https://eapp.dhamultan.org/Maps/map.php?type=dzI=" },
      { label: "Sector X", href: "https://eapp.dhamultan.org/Maps/map.php?type=eA==" },
      { label: "Sector Y", href: "https://eapp.dhamultan.org/Maps/map.php?type=eQ==" },
    ],
    sourceName: "official DHA Multan website",
    sourceUrl: "https://www.dhamultan.org/",
    mapsNote: "Maps stay on the official DHA Multan viewer, so they are always the current version. Tap a name to open that official map.",
  },
  {
    slug: "gujranwala",
    name: "DHA Gujranwala",
    city: "Gujranwala",
    tagline: "Phase 1 sectors and commercial zones. Official maps below.",
    facts: [
      "Official maps cover Phase 1 sectors A, B, C, D, E, G, J, K, L, M and Q, the Executive Block and commercial zones.",
      "Sheets are marked provisional by the authority and layouts can change.",
      "Phase 2 and Sector H claims are unconfirmed.",
    ],
    phases: [
      { name: "Sector A" }, { name: "Sector B" }, { name: "Sector C" },
      { name: "Sector D" }, { name: "Sector E" }, { name: "Sector G" },
      { name: "Sector J" }, { name: "Sector K" }, { name: "Sector L" },
      { name: "Sector M" }, { name: "Sector Q" },
      { name: "Executive Block" }, { name: "Commercial zones" },
      { name: "Phase 2 and Sector H", note: "Unconfirmed.", unconfirmed: true },
    ],
    maps: [
      { label: "Master Plan (provisional)", src: "/img/dha-maps/gujranwala/master-plan.jpg", w: 2200, h: 1556 },
      { label: "Sector A Block A-2", src: "/img/dha-maps/gujranwala/sector-a.jpg", w: 2200, h: 1739 },
      { label: "Sector B", src: "/img/dha-maps/gujranwala/sector-b.jpg", w: 1760, h: 2200 },
      { label: "Sector C", src: "/img/dha-maps/gujranwala/sector-c.jpg", w: 1794, h: 1870 },
      { label: "Sector D", src: "/img/dha-maps/gujranwala/sector-d.jpg", w: 1869, h: 1524 },
      { label: "Sector E", src: "/img/dha-maps/gujranwala/sector-e.jpg", w: 2200, h: 1553 },
      { label: "Sector G", src: "/img/dha-maps/gujranwala/sector-g.jpg", w: 2171, h: 1834 },
      { label: "Sector J", src: "/img/dha-maps/gujranwala/sector-j.jpg", w: 1589, h: 1288 },
      { label: "Sectors K and L", src: "/img/dha-maps/gujranwala/sector-k-l.jpg", w: 2200, h: 1911 },
      { label: "Sector M", src: "/img/dha-maps/gujranwala/sector-m.jpg", w: 1749, h: 1870 },
      { label: "Sector Q", src: "/img/dha-maps/gujranwala/sector-q.jpg", w: 2200, h: 1600 },
      { label: "Rachna Villas Sector A", src: "/img/dha-maps/gujranwala/rachna-villas.jpg", w: 2200, h: 1693 },
      { label: "Executive Block", src: "/img/dha-maps/gujranwala/executive-block.jpg", w: 1280, h: 338 },
      { label: "Commercial Zone 1", src: "/img/dha-maps/gujranwala/commercial-zone-1.jpg", w: 1772, h: 1063 },
      { label: "Commercial Zone 2", src: "/img/dha-maps/gujranwala/commercial-zone-2.jpg", w: 1772, h: 1063 },
      { label: "Commercial Zone 3", src: "/img/dha-maps/gujranwala/commercial-zone-3.jpg", w: 2200, h: 794 },
      { label: "Sector K Main Commercial", src: "/img/dha-maps/gujranwala/sector-k-commercial.jpg", w: 2200, h: 1445 },
      { label: "Sector L Main Commercial", src: "/img/dha-maps/gujranwala/sector-l-commercial.jpg", w: 2200, h: 1784 },
      { label: "Sector M Main Commercial", src: "/img/dha-maps/gujranwala/sector-m-commercial.jpg", w: 2200, h: 1556 },
      { label: "Dealer Enclave and Commercial Zone 4", src: "/img/dha-maps/gujranwala/dealer-enclave.jpg", w: 1479, h: 2200 },
    ],
    sourceName: "official DHA Gujranwala website",
    sourceUrl: "https://www.dhagwa.com/Home/LocationMap",
    mapsNote: "20 official maps, marked provisional by the authority. Tap a map to open it full size, then pinch to zoom.",
  },
  {
    slug: "bahawalpur",
    name: "DHA Bahawalpur",
    city: "Bahawalpur",
    tagline: "Lettered sectors, Orchard Enclave and Defence Gardenia.",
    facts: [
      "Official key plans name sectors A, B, C, D, E, F, G, H, J, M, N, P and Q, plus Orchard Enclave, villas and Defence Gardenia.",
      "Possession opening was reported for sectors D, F and N. Confirm current status with the authority.",
    ],
    phases: [
      { name: "Sectors A to Q", note: "Lettered sectors on official key plans." },
      { name: "Orchard Enclave" }, { name: "Defence Gardenia" },
      { name: "Villas" },
    ],
    maps: [
      { label: "Sector B", src: "/img/dha-maps/bahawalpur/sector-b.jpg", w: 1755, h: 1240 },
      { label: "Sector M", src: "/img/dha-maps/bahawalpur/sector-m.jpg", w: 2200, h: 1556 },
      { label: "Sector P", src: "/img/dha-maps/bahawalpur/sector-p.jpg", w: 2200, h: 1556 },
      { label: "Orchard Enclave", src: "/img/dha-maps/bahawalpur/orchard-enclave.jpg", w: 2200, h: 1556 },
      { label: "Defence Gardenia", src: "/img/dha-maps/bahawalpur/defence-gardenia.jpg", w: 2200, h: 1556 },
    ],
    sourceName: "official DHA Bahawalpur website",
    sourceUrl: "https://dhabahawalpur.com/about",
    mapsNote: "5 clean official map sheets. Tap a map to open it full size, then pinch to zoom.",
  },
  {
    slug: "peshawar",
    name: "DHA Peshawar",
    city: "Peshawar",
    tagline: "Sectors A, B, C, Prism and G. Official maps below.",
    facts: [
      "Sectors A, B, C, Prism and G are developed or completed in milestone reporting. Sector E is developing.",
      "Sector Prism here is inside DHA Peshawar. It is not Lahore Phase IX Prism.",
      "Expansion sector letters beyond these are unconfirmed.",
    ],
    phases: [
      { name: "Sector A" }, { name: "Sector B" }, { name: "Sector C" },
      { name: "Sector Prism", note: "Inside DHA Peshawar, not Lahore Prism." },
      { name: "Sector G" },
      { name: "Sector E", note: "Developing." },
      { name: "Expansion sectors", note: "Unconfirmed.", unconfirmed: true },
    ],
    maps: [
      { label: "Complete Town Plan", src: "/img/dha-maps/peshawar/complete-town-plan.jpg", w: 1398, h: 1080 },
      { label: "Sector A", src: "/img/dha-maps/peshawar/sector-a.jpg", w: 1080, h: 1080 },
      { label: "Sector B", src: "/img/dha-maps/peshawar/sector-b.jpg", w: 684, h: 1080 },
      { label: "Sector C", src: "/img/dha-maps/peshawar/sector-c.jpg", w: 1005, h: 1080 },
      { label: "Sector Prism", src: "/img/dha-maps/peshawar/sector-prism.jpg", w: 1542, h: 1080 },
      { label: "Sector G-1", src: "/img/dha-maps/peshawar/sector-g1.jpg", w: 1618, h: 1080 },
      { label: "Commercial Zone A", src: "/img/dha-maps/peshawar/commercial-zone-a.jpg", w: 1528, h: 1080 },
      { label: "Commercial Zone B", src: "/img/dha-maps/peshawar/commercial-zone-b.jpg", w: 1518, h: 1080 },
      { label: "Central Commercial District", src: "/img/dha-maps/peshawar/central-commercial.jpg", w: 1565, h: 1080 },
      { label: "Roads Naming Map", src: "/img/dha-maps/peshawar/roads-naming.jpg", w: 1527, h: 1080 },
    ],
    sourceName: "official DHA Peshawar website",
    sourceUrl: "https://www.dhapeshawar.org/",
    mapsNote: "10 official maps. Tap a map to open it full size, then pinch to zoom.",
  },
  {
    slug: "quetta",
    name: "DHA Quetta",
    city: "Quetta",
    tagline: "Early Bird sectors on RCD Highway, Kuchlak. Official site linked.",
    facts: [
      "Early Bird A1, A2 and A3 have partial possession. Zarghoon A4/2 possession was reported in November 2026.",
      "The wider sector list is unconfirmed.",
      "No downloadable official map is published, so no map is hosted here. Use the official website link below.",
    ],
    phases: [
      { name: "Early Bird A1, A2, A3", note: "Partial possession." },
      { name: "Zarghoon A4/2", note: "Possession reported November 2026." },
      { name: "Wider sectors", note: "Unconfirmed.", unconfirmed: true },
    ],
    maps: [],
    sourceName: "official DHA Quetta website",
    sourceUrl: "https://www.dhaquetta.org/about",
    mapsNote: "No downloadable official map is published by this authority. Check the official website for current information.",
  },
];

export function getDhaAuthority(slug: string): DhaAuthority | undefined {
  return DHA_AUTHORITIES.find((a) => a.slug === slug);
}
