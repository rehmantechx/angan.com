// DHA area guide data, added 31 Dec 2026 on the owner order.
// Verified facts only, from the 31 Dec 2026 audit research against
// each official DHA authority website. Source URL per authority is
// in sourceUrl and shown on the page. No prices, no availability
// claims, no invented plots anywhere in this file. Unconfirmed
// phases are labelled unconfirmed and never shown as launched.
// Map previews are fast thumbnails. Full maps are high-resolution
// re-encodes of the official originals (vector PDFs rendered at
// 150 to 500 dpi, raster sheets capped at 8000px, Cloudinary
// 10 MB upload limit respected), hosted on Cloudinary and loaded
// only when a visitor taps a map, so plot numbers stay readable
// at zoom without slowing authority pages.
// each labelled with its source on the page. DHA Mangla and DHA
// Hyderabad are excluded: neither is a verified authority. MGH
// Pakistan at Mangla is a private project, never DHA.
export type DhaMap = {
  label: string;
  // Fast preview thumbnail served from the site itself.
  src: string;
  w: number;
  h: number;
  // Full readable map, re-encoded from the official original at
  // high resolution and hosted on Cloudinary so the repo and
  // authority pages stay light. Opens only on tap.
  fullSrc: string;
  fullW: number;
  fullH: number;
};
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
  // Official authority logo, taken from the authority's own
  // official website on 1 Jan 2027 and shown small for
  // identification only, with a source note on the page. It does
  // not mean the authority endorses Anngan. DHA
  // Islamabad-Rawalpindi has no logo here: its official website
  // blocked the fetch on 1 Jan 2027, so no unofficial copy is used.
  logo?: { src: string; w: number; h: number };
  // Real photos with credits. City landmark photos are labelled
  // as city photos, never as DHA itself.
  gallery?: { src: string; w: number; h: number; alt: string; credit: string; creditHref: string }[];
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
      "Authority office: Sector A, Phase VI, DHA Lahore. Phone +92 42 111-342-547. Public dealing Monday to Friday, 9:30 AM to 4:30 PM (official website, checked 1 Jan 2027).",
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
      { label: "Phase I", src: "/img/dha-maps/lahore/phase-1.jpg", w: 2200, h: 1650, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735952/dha-maps-full-20261231/lahore/phase-1.jpg", fullW: 7200, fullH: 5400 },
      { label: "Phase II", src: "/img/dha-maps/lahore/phase-2.jpg", w: 2200, h: 1650, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735951/dha-maps-full-20261231/lahore/phase-2.jpg", fullW: 7200, fullH: 5400 },
      { label: "Phase III", src: "/img/dha-maps/lahore/phase-3.jpg", w: 2200, h: 1650, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735952/dha-maps-full-20261231/lahore/phase-3.jpg", fullW: 7200, fullH: 5400 },
      { label: "Phase IV", src: "/img/dha-maps/lahore/phase-4.jpg", w: 2200, h: 1654, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735951/dha-maps-full-20261231/lahore/phase-4.jpg", fullW: 5986, fullH: 4500 },
      { label: "Phase V", src: "/img/dha-maps/lahore/phase-5.jpg", w: 2200, h: 1650, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735962/dha-maps-full-20261231/lahore/phase-5.jpg", fullW: 7200, fullH: 5400 },
      { label: "Phase VI", src: "/img/dha-maps/lahore/phase-6.jpg", w: 2200, h: 1650, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735960/dha-maps-full-20261231/lahore/phase-6.jpg", fullW: 7200, fullH: 5400 },
      { label: "Phase VII", src: "/img/dha-maps/lahore/phase-7.jpg", w: 2200, h: 1654, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735959/dha-maps-full-20261231/lahore/phase-7.jpg", fullW: 5986, fullH: 4500 },
      { label: "Phase VII Sector Y", src: "/img/dha-maps/lahore/phase-7-sector-y.jpg", w: 2200, h: 1650, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735957/dha-maps-full-20261231/lahore/phase-7-sector-y.jpg", fullW: 7200, fullH: 5400 },
      { label: "Phase VIII", src: "/img/dha-maps/lahore/phase-8.jpg", w: 2200, h: 1650, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735965/dha-maps-full-20261231/lahore/phase-8.jpg", fullW: 7200, fullH: 5400 },
      { label: "Phase VIII Sector Z (IVY Green)", src: "/img/dha-maps/lahore/phase-8-sector-z.jpg", w: 1650, h: 2200, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735965/dha-maps-full-20261231/lahore/phase-8-sector-z.jpg", fullW: 5400, fullH: 7200 },
      { label: "Phase VIII Commercial Broadway", src: "/img/dha-maps/lahore/phase-8-commercial-broadway.jpg", w: 2200, h: 1650, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735967/dha-maps-full-20261231/lahore/phase-8-commercial-broadway.jpg", fullW: 7200, fullH: 5400 },
      { label: "Phase VIII Ex Air Avenue", src: "/img/dha-maps/lahore/phase-8-ex-air-avenue.jpg", w: 2200, h: 1650, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735969/dha-maps-full-20261231/lahore/phase-8-ex-air-avenue.jpg", fullW: 7200, fullH: 5400 },
      { label: "Phase VIII Ex Park View", src: "/img/dha-maps/lahore/phase-8-ex-park-view.jpg", w: 1654, h: 2200, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735973/dha-maps-full-20261231/lahore/phase-8-ex-park-view.jpg", fullW: 4500, fullH: 5986 },
      { label: "Phase IX Town", src: "/img/dha-maps/lahore/phase-9-town.jpg", w: 2200, h: 1650, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735972/dha-maps-full-20261231/lahore/phase-9-town.jpg", fullW: 7200, fullH: 5400 },
      { label: "Phase IX Prism", src: "/img/dha-maps/lahore/phase-9-prism.jpg", w: 2200, h: 1650, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735975/dha-maps-full-20261231/lahore/phase-9-prism.jpg", fullW: 7200, fullH: 5400 },
      { label: "Phase XI Rahbar Sectors I to III", src: "/img/dha-maps/lahore/phase-11-rahbar-1-3.jpg", w: 2200, h: 1650, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735974/dha-maps-full-20261231/lahore/phase-11-rahbar-1-3.jpg", fullW: 7200, fullH: 5400 },
      { label: "Phase XI Rahbar Sector IV", src: "/img/dha-maps/lahore/phase-11-rahbar-4.jpg", w: 1650, h: 2200, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735979/dha-maps-full-20261231/lahore/phase-11-rahbar-4.jpg", fullW: 5400, fullH: 7200 },
      { label: "Phase XI Rahbar Sector V", src: "/img/dha-maps/lahore/phase-11-rahbar-5.jpg", w: 1654, h: 2200, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735977/dha-maps-full-20261231/lahore/phase-11-rahbar-5.jpg", fullW: 4500, fullH: 5986 },
      { label: "Phase XII EME", src: "/img/dha-maps/lahore/phase-12-eme.jpg", w: 2200, h: 1650, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735981/dha-maps-full-20261231/lahore/phase-12-eme.jpg", fullW: 7200, fullH: 5400 },
    ],
    photo: { src: "/img/dha/dha-lahore-phase-5.jpg", w: 1600, h: 1068, alt: "School Chowk monument, DHA Phase V, Lahore", credit: "Photo: Shaguftakarim, CC BY-SA 4.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:School_Square_in_Lahore.jpg" },
    logo: { src: "/img/dha/logo-lahore.png", w: 192, h: 192 },
    gallery: [
      { src: "/img/dha/dha-lahore-phase-5.jpg", w: 1600, h: 1068, alt: "School Chowk monument, DHA Phase V, Lahore", credit: "Photo: Shaguftakarim, CC BY-SA 4.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:School_Square_in_Lahore.jpg" },
      { src: "/img/gallery/dha-lahore-rising-sun-institute.jpg", w: 1024, h: 587, alt: "Rising Sun Institute, DHA Campus Lahore", credit: "Photo: Farooqalifarooq, CC BY-SA 4.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:Rising_Sun_Institute_for_Special_Children_DHA_Campus_Lahore.jpg" },
    ],
    sourceName: "official DHA Lahore website",
    sourceUrl: "https://dhalahore.org/dha-phases-maps/",
    mapsNote: "19 official maps. Phase X and Phase XIII have no official map, so no map is shown for them. Tap a map to open the full readable map. Pinch, drag, or use the zoom buttons to read plot numbers.",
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
      "DHA City Karachi has its own official website, linked from the DHA Karachi home page (checked 1 Jan 2027).",
    ],
    phases: [
      { name: "Phase I" }, { name: "Phase II and Extension" },
      { name: "Phase IV" }, { name: "Phase V and Extension" },
      { name: "Phase VI" }, { name: "Phase VII and Extension" },
      { name: "Phase VIII", note: "Partly developing." },
      { name: "DHA City Karachi", note: "Sub-project, 16-sector master plan." },
    ],
    maps: [
      { label: "Phase I", src: "/img/dha-maps/karachi/phase-1.jpg", w: 2200, h: 1556, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735979/dha-maps-full-20261231/karachi/phase-1.jpg", fullW: 7017, fullH: 4963 },
      { label: "Phase II and Extension", src: "/img/dha-maps/karachi/phase-2-ext.jpg", w: 2200, h: 1556, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735982/dha-maps-full-20261231/karachi/phase-2-ext.jpg", fullW: 7017, fullH: 4963 },
      { label: "Phase IV", src: "/img/dha-maps/karachi/phase-4.jpg", w: 2200, h: 1556, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735984/dha-maps-full-20261231/karachi/phase-4.jpg", fullW: 7017, fullH: 4963 },
      { label: "Phase V and Extension", src: "/img/dha-maps/karachi/phase-5.jpg", w: 2200, h: 1556, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735984/dha-maps-full-20261231/karachi/phase-5.jpg", fullW: 7017, fullH: 4963 },
      { label: "Phase VI", src: "/img/dha-maps/karachi/phase-6.jpg", w: 1554, h: 2200, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735986/dha-maps-full-20261231/karachi/phase-6.jpg", fullW: 4912, fullH: 6954 },
      { label: "Phase VII and Extension", src: "/img/dha-maps/karachi/phase-7-ext.jpg", w: 2200, h: 1556, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735986/dha-maps-full-20261231/karachi/phase-7-ext.jpg", fullW: 7017, fullH: 4963 },
      { label: "Phase VIII", src: "/img/dha-maps/karachi/phase-8.jpg", w: 2200, h: 1556, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735989/dha-maps-full-20261231/karachi/phase-8.jpg", fullW: 7017, fullH: 4963 },
    ],
    photo: { src: "/img/dha/dha-karachi-phase-8.jpg", w: 1600, h: 1051, alt: "DHA Phase 8, Karachi", credit: "Photo: King Eliot, CC BY-SA 4.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:DHA_Phase_8_Karachi.jpg" },
    logo: { src: "/img/dha/logo-karachi.png", w: 400, h: 400 },
    gallery: [
      { src: "/img/dha/dha-karachi-phase-8.jpg", w: 1600, h: 1051, alt: "DHA Phase 8, Karachi", credit: "Photo: King Eliot, CC BY-SA 4.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:DHA_Phase_8_Karachi.jpg" },
      { src: "/img/gallery/dha-karachi-akd-towers.jpg", w: 1600, h: 1047, alt: "AKD Towers, DHA Karachi", credit: "Photo: King Eliot, CC BY-SA 4.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:AKD_Towers_Karachi.jpg" },
      { src: "/img/gallery/dha-karachi-marina-towers.jpg", w: 1600, h: 1065, alt: "Marina towers under construction, DHA Phase 8 Karachi, 2022", credit: "Photo: King Eliot, CC BY-SA 4.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:Marina_Tower_DHA8_Karachi.jpg" },
      { src: "/img/gallery/dha-karachi-mosque.jpg", w: 1600, h: 1064, alt: "Mosque in DHA, Karachi", credit: "Photo: Saki, CC BY-SA 3.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:Mosque_in_DHA,_Karachi.JPG" },
      { src: "/img/gallery/dha-karachi-nisar-shaheed-park.jpg", w: 1600, h: 900, alt: "Nisar Shaheed Park, DHA Karachi", credit: "Photo: Crosji, CC0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Nisar_Shaheed_Park.jpg" },
      { src: "/img/gallery/dha-karachi-tooba-mosque.jpg", w: 1600, h: 1200, alt: "Masjid-e-Tooba, DHA Karachi", credit: "Photo: Muhammad Saqib Khan, CC BY-SA 3.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:Tooba_Mosque-3.jpg" },
    ],
    sourceName: "official DHA Karachi website",
    sourceUrl: "https://www.dhakarachi.org/dha-karachi-maps/",
    mapsNote: "7 official guide maps. Tap a map to open the full readable map. Pinch, drag, or use the zoom buttons to read plot numbers.",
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
    gallery: [
      { src: "/img/dha/dha-islamabad.jpg", w: 800, h: 535, alt: "World Trade Centre and Defence Housing Authority building, Islamabad", credit: "Photo: Sizzling hnny, CC BY-SA 3.0, via Wikimedia Commons", creditHref: "https://commons.wikimedia.org/wiki/File:World_trade_Centre_and_Defence_Housing_Authority_in_Islamabad.jpg" },
    ],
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
      "Authority office: Muhammad Ali Jinnah Avenue, Sector H, DHA Multan. Phone 061-111-111-189 (official website, checked 1 Jan 2027).",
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
    photo: { src: "/img/dha/city-multan.jpg", w: 1600, h: 1067, alt: "Tomb of Shah Rukn-e-Alam, Multan city landmark (city photo, not DHA Multan)", credit: "Photo: Junaidshah11, CC BY-SA 4.0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Tomb_of_Shah_Rukn-e-Alam_in_Multan_PK_1.jpg" },
    logo: { src: "/img/dha/logo-multan.png", w: 256, h: 256 },
    gallery: [
      { src: "/img/dha/city-multan.jpg", w: 1600, h: 1067, alt: "Tomb of Shah Rukn-e-Alam, Multan city landmark (city photo, not DHA Multan)", credit: "Photo: Junaidshah11, CC BY-SA 4.0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Tomb_of_Shah_Rukn-e-Alam_in_Multan_PK_1.jpg" },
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
      "The authority reported its 132 kV grid station fully energized on its official home page (checked 1 Jan 2027).",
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
      { label: "Master Plan (provisional)", src: "/img/dha-maps/gujranwala/master-plan.jpg", w: 2200, h: 1556, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735987/dha-maps-full-20261231/gujranwala/master-plan.jpg", fullW: 6617, fullH: 4678 },
      { label: "Sector A Block A-2", src: "/img/dha-maps/gujranwala/sector-a.jpg", w: 2200, h: 1739, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735994/dha-maps-full-20261231/gujranwala/sector-a.jpg", fullW: 8000, fullH: 6323 },
      { label: "Sector B", src: "/img/dha-maps/gujranwala/sector-b.jpg", w: 1760, h: 2200, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735996/dha-maps-full-20261231/gujranwala/sector-b.jpg", fullW: 6400, fullH: 8000 },
      { label: "Sector C", src: "/img/dha-maps/gujranwala/sector-c.jpg", w: 1794, h: 1870, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735999/dha-maps-full-20261231/gujranwala/sector-c.jpg", fullW: 6182, fullH: 6443 },
      { label: "Sector D", src: "/img/dha-maps/gujranwala/sector-d.jpg", w: 1869, h: 1524, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735994/dha-maps-full-20261231/gujranwala/sector-d.jpg", fullW: 3381, fullH: 2757 },
      { label: "Sector E", src: "/img/dha-maps/gujranwala/sector-e.jpg", w: 2200, h: 1553, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736004/dha-maps-full-20261231/gujranwala/sector-e.jpg", fullW: 8000, fullH: 5648 },
      { label: "Sector G", src: "/img/dha-maps/gujranwala/sector-g.jpg", w: 2171, h: 1834, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736005/dha-maps-full-20261231/gujranwala/sector-g.jpg", fullW: 8000, fullH: 6758 },
      { label: "Sector J", src: "/img/dha-maps/gujranwala/sector-j.jpg", w: 1589, h: 1288, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736003/dha-maps-full-20261231/gujranwala/sector-j.jpg", fullW: 4373, fullH: 3547 },
      { label: "Sectors K and L", src: "/img/dha-maps/gujranwala/sector-k-l.jpg", w: 2200, h: 1911, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798735801/dha-maps-full-20261231/gujranwala/sector-k-l.jpg", fullW: 8000, fullH: 6950 },
      { label: "Sector M", src: "/img/dha-maps/gujranwala/sector-m.jpg", w: 1749, h: 1870, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736013/dha-maps-full-20261231/gujranwala/sector-m.jpg", fullW: 7482, fullH: 8000 },
      { label: "Sector Q", src: "/img/dha-maps/gujranwala/sector-q.jpg", w: 2200, h: 1600, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736015/dha-maps-full-20261231/gujranwala/sector-q.jpg", fullW: 8000, fullH: 5818 },
      { label: "Rachna Villas Sector A", src: "/img/dha-maps/gujranwala/rachna-villas.jpg", w: 2200, h: 1693, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736010/dha-maps-full-20261231/gujranwala/rachna-villas.jpg", fullW: 4405, fullH: 3389 },
      { label: "Executive Block", src: "/img/dha-maps/gujranwala/executive-block.jpg", w: 1280, h: 338, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736007/dha-maps-full-20261231/gujranwala/executive-block.jpg", fullW: 1280, fullH: 338 },
      { label: "Commercial Zone 1", src: "/img/dha-maps/gujranwala/commercial-zone-1.jpg", w: 1772, h: 1063, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736014/dha-maps-full-20261231/gujranwala/commercial-zone-1.jpg", fullW: 8000, fullH: 4800 },
      { label: "Commercial Zone 2", src: "/img/dha-maps/gujranwala/commercial-zone-2.jpg", w: 1772, h: 1063, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736017/dha-maps-full-20261231/gujranwala/commercial-zone-2.jpg", fullW: 8000, fullH: 4800 },
      { label: "Commercial Zone 3", src: "/img/dha-maps/gujranwala/commercial-zone-3.jpg", w: 2200, h: 794, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736019/dha-maps-full-20261231/gujranwala/commercial-zone-3.jpg", fullW: 8000, fullH: 2887 },
      { label: "Sector K Main Commercial", src: "/img/dha-maps/gujranwala/sector-k-commercial.jpg", w: 2200, h: 1445, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736024/dha-maps-full-20261231/gujranwala/sector-k-commercial.jpg", fullW: 8000, fullH: 5256 },
      { label: "Sector L Main Commercial", src: "/img/dha-maps/gujranwala/sector-l-commercial.jpg", w: 2200, h: 1784, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736023/dha-maps-full-20261231/gujranwala/sector-l-commercial.jpg", fullW: 8000, fullH: 6487 },
      { label: "Sector M Main Commercial", src: "/img/dha-maps/gujranwala/sector-m-commercial.jpg", w: 2200, h: 1556, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736028/dha-maps-full-20261231/gujranwala/sector-m-commercial.jpg", fullW: 8000, fullH: 5658 },
      { label: "Dealer Enclave and Commercial Zone 4", src: "/img/dha-maps/gujranwala/dealer-enclave.jpg", w: 1479, h: 2200, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736023/dha-maps-full-20261231/gujranwala/dealer-enclave.jpg", fullW: 4716, fullH: 7015 },
    ],
    photo: { src: "/img/dha/city-gujranwala.jpg", w: 1600, h: 1200, alt: "Gujranwala flyover at dusk, Gujranwala city (city photo, not DHA Gujranwala)", credit: "Photo: Faraz Ishfaq Shah, CC BY-SA 4.0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Gujranwala_flyover.jpg" },
    logo: { src: "/img/dha/logo-gujranwala.png", w: 225, h: 224 },
    gallery: [
      { src: "/img/dha/city-gujranwala.jpg", w: 1600, h: 1200, alt: "Gujranwala flyover at dusk, Gujranwala city (city photo, not DHA Gujranwala)", credit: "Photo: Faraz Ishfaq Shah, CC BY-SA 4.0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Gujranwala_flyover.jpg" },
    ],
    sourceName: "official DHA Gujranwala website",
    sourceUrl: "https://www.dhagwa.com/Home/LocationMap",
    mapsNote: "20 official maps, marked provisional by the authority. Tap a map to open the full readable map. Pinch, drag, or use the zoom buttons to read plot numbers.",
  },
  {
    slug: "bahawalpur",
    name: "DHA Bahawalpur",
    city: "Bahawalpur",
    tagline: "Lettered sectors, Orchard Enclave and Defence Gardenia.",
    facts: [
      "Official key plans name sectors A, B, C, D, E, F, G, H, J, M, N, P and Q, plus Orchard Enclave, villas and Defence Gardenia.",
      "Possession opening was reported for sectors D, F and N. Confirm current status with the authority.",
      "Head office: Jinnah Avenue (MB-2), APE Canal Road, Bahawalpur. Phone +92 62 111 111 518 (official website, checked 1 Jan 2027).",
    ],
    phases: [
      { name: "Sectors A to Q", note: "Lettered sectors on official key plans." },
      { name: "Orchard Enclave" }, { name: "Defence Gardenia" },
      { name: "Villas" },
    ],
    maps: [
      { label: "Sector B", src: "/img/dha-maps/bahawalpur/sector-b.jpg", w: 1755, h: 1240, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736028/dha-maps-full-20261231/bahawalpur/sector-b.jpg", fullW: 5848, fullH: 4132 },
      { label: "Sector M", src: "/img/dha-maps/bahawalpur/sector-m.jpg", w: 2200, h: 1556, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736028/dha-maps-full-20261231/bahawalpur/sector-m.jpg", fullW: 6617, fullH: 4678 },
      { label: "Sector P", src: "/img/dha-maps/bahawalpur/sector-p.jpg", w: 2200, h: 1556, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736029/dha-maps-full-20261231/bahawalpur/sector-p.jpg", fullW: 6617, fullH: 4678 },
      { label: "Orchard Enclave", src: "/img/dha-maps/bahawalpur/orchard-enclave.jpg", w: 2200, h: 1556, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736031/dha-maps-full-20261231/bahawalpur/orchard-enclave.jpg", fullW: 6617, fullH: 4678 },
      { label: "Defence Gardenia", src: "/img/dha-maps/bahawalpur/defence-gardenia.jpg", w: 2200, h: 1556, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736031/dha-maps-full-20261231/bahawalpur/defence-gardenia.jpg", fullW: 6617, fullH: 4678 },
    ],
    photo: { src: "/img/dha/city-bahawalpur.jpg", w: 1600, h: 1202, alt: "Noor Mahal, Bahawalpur city landmark (city photo, not DHA Bahawalpur)", credit: "Photo: Muhammad Ashar, CC BY-SA 3.0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Front_Elevation_of_Noor_Mahal.jpg" },
    logo: { src: "/img/dha/logo-bahawalpur.png", w: 186, h: 70 },
    gallery: [
      { src: "/img/dha/city-bahawalpur.jpg", w: 1600, h: 1202, alt: "Noor Mahal, Bahawalpur city landmark (city photo, not DHA Bahawalpur)", credit: "Photo: Muhammad Ashar, CC BY-SA 3.0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Front_Elevation_of_Noor_Mahal.jpg" },
    ],
    sourceName: "official DHA Bahawalpur website",
    sourceUrl: "https://dhabahawalpur.com/about",
    mapsNote: "5 clean official map sheets. Tap a map to open the full readable map. Pinch, drag, or use the zoom buttons to read plot numbers.",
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
      "Announced in 2014 under the Provincial Assembly Act, 2009. It sits by the Northern Bypass and Ring Road, with direct access to University Road (official website, checked 1 Jan 2027).",
      "Official news: Sector G development completed and inaugurated, Sector E development commenced (checked 1 Jan 2027).",
    ],
    phases: [
      { name: "Sector A" }, { name: "Sector B" }, { name: "Sector C" },
      { name: "Sector Prism", note: "Inside DHA Peshawar, not Lahore Prism." },
      { name: "Sector G" },
      { name: "Sector E", note: "Developing." },
      { name: "Expansion sectors", note: "Unconfirmed.", unconfirmed: true },
    ],
    maps: [
      { label: "Complete Town Plan", src: "/img/dha-maps/peshawar/complete-town-plan.jpg", w: 1398, h: 1080, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736030/dha-maps-full-20261231/peshawar/complete-town-plan.jpg", fullW: 1398, fullH: 1080 },
      { label: "Sector A", src: "/img/dha-maps/peshawar/sector-a.jpg", w: 1080, h: 1080, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736031/dha-maps-full-20261231/peshawar/sector-a.jpg", fullW: 1080, fullH: 1080 },
      { label: "Sector B", src: "/img/dha-maps/peshawar/sector-b.jpg", w: 684, h: 1080, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736031/dha-maps-full-20261231/peshawar/sector-b.jpg", fullW: 684, fullH: 1080 },
      { label: "Sector C", src: "/img/dha-maps/peshawar/sector-c.jpg", w: 1005, h: 1080, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736033/dha-maps-full-20261231/peshawar/sector-c.jpg", fullW: 1005, fullH: 1080 },
      { label: "Sector Prism", src: "/img/dha-maps/peshawar/sector-prism.jpg", w: 1542, h: 1080, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736033/dha-maps-full-20261231/peshawar/sector-prism.jpg", fullW: 1542, fullH: 1080 },
      { label: "Sector G-1", src: "/img/dha-maps/peshawar/sector-g1.jpg", w: 1618, h: 1080, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736033/dha-maps-full-20261231/peshawar/sector-g1.jpg", fullW: 1618, fullH: 1080 },
      { label: "Commercial Zone A", src: "/img/dha-maps/peshawar/commercial-zone-a.jpg", w: 1528, h: 1080, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736033/dha-maps-full-20261231/peshawar/commercial-zone-a.jpg", fullW: 1528, fullH: 1080 },
      { label: "Commercial Zone B", src: "/img/dha-maps/peshawar/commercial-zone-b.jpg", w: 1518, h: 1080, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736034/dha-maps-full-20261231/peshawar/commercial-zone-b.jpg", fullW: 1518, fullH: 1080 },
      { label: "Central Commercial District", src: "/img/dha-maps/peshawar/central-commercial.jpg", w: 1565, h: 1080, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736034/dha-maps-full-20261231/peshawar/central-commercial.jpg", fullW: 1565, fullH: 1080 },
      { label: "Roads Naming Map", src: "/img/dha-maps/peshawar/roads-naming.jpg", w: 1527, h: 1080, fullSrc: "https://res.cloudinary.com/jnlwr71e/image/upload/v1798736034/dha-maps-full-20261231/peshawar/roads-naming.jpg", fullW: 1527, fullH: 1080 },
    ],
    photo: { src: "/img/dha/city-peshawar.jpg", w: 1600, h: 796, alt: "Islamia College, Peshawar city landmark (city photo, not DHA Peshawar)", credit: "Photo: Zafarmaini, CC BY-SA 4.0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Islamia_College_Peshawar_(Public_Sector_University),_Khyber_Pakhtunkhwa,_Pakistan_cropped.jpg" },
    logo: { src: "/img/dha/logo-peshawar.png", w: 120, h: 120 },
    gallery: [
      { src: "/img/dha/city-peshawar.jpg", w: 1600, h: 796, alt: "Islamia College, Peshawar city landmark (city photo, not DHA Peshawar)", credit: "Photo: Zafarmaini, CC BY-SA 4.0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Islamia_College_Peshawar_(Public_Sector_University),_Khyber_Pakhtunkhwa,_Pakistan_cropped.jpg" },
    ],
    sourceName: "official DHA Peshawar website",
    sourceUrl: "https://www.dhapeshawar.org/",
    mapsNote: "10 official maps. Tap a map to open the full readable map. Pinch, drag, or use the zoom buttons to read plot numbers.",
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
      "The authority says DHA Quetta spans 10,000 acres on RCD Highway, Kuchlak (official website, checked 1 Jan 2027).",
      "Early Bird A1 is reached from Jinnah Entrance Gate. A2 has the central mosque and first house. A3 is nearest Central Park, with the zoo and bird aviary (official website, checked 1 Jan 2027).",
    ],
    phases: [
      { name: "Early Bird A1, A2, A3", note: "Partial possession." },
      { name: "Zarghoon A4/2", note: "Possession reported November 2026." },
      { name: "Wider sectors", note: "Unconfirmed.", unconfirmed: true },
    ],
    maps: [],
    photo: { src: "/img/dha/city-quetta.jpg", w: 1600, h: 1067, alt: "Hanna Lake near Quetta (city photo, not DHA Quetta)", credit: "Photo: Aysafaran, CC BY-SA 4.0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Hanna_Lake_Quetta.jpg" },
    logo: { src: "/img/dha/logo-quetta.svg", w: 475, h: 200 },
    gallery: [
      { src: "/img/dha/city-quetta.jpg", w: 1600, h: 1067, alt: "Hanna Lake near Quetta (city photo, not DHA Quetta)", credit: "Photo: Aysafaran, CC BY-SA 4.0, via Wikimedia Commons (resized)", creditHref: "https://commons.wikimedia.org/wiki/File:Hanna_Lake_Quetta.jpg" },
    ],
    sourceName: "official DHA Quetta website",
    sourceUrl: "https://www.dhaquetta.org/about",
    mapsNote: "No downloadable official map is published by this authority. Check the official website for current information.",
  },
];

// Owner order for the Societies DHA grid, 1 Jan 2027: Karachi
// (including DHA City Karachi), Lahore, Islamabad-Rawalpindi,
// Multan, Bahawalpur, Gujranwala, Peshawar, Quetta.
export const DHA_DISPLAY_ORDER = [
  "karachi",
  "lahore",
  "islamabad-rawalpindi",
  "multan",
  "bahawalpur",
  "gujranwala",
  "peshawar",
  "quetta",
];
export const DHA_AUTHORITIES_ORDERED: DhaAuthority[] = DHA_DISPLAY_ORDER.map(
  (slug) => DHA_AUTHORITIES.find((a) => a.slug === slug) as DhaAuthority
);

export function getDhaAuthority(slug: string): DhaAuthority | undefined {
  return DHA_AUTHORITIES.find((a) => a.slug === slug);
}
