// Real project facts copied from the static site project pages
// (project-mgh.html, project-global.html, project-alghani.html,
// project-grain.html, project-kashmir.html) and SOURCES.md. Nothing
// invented. Where a fact is not published, the page says so instead
// of guessing.
import { GRAIN_MARKET } from "./seed";

export type ProjectPhoto = { file: string; caption: string };

export type ProjectDetails = {
  intro: string;
  photos: ProjectPhoto[];
  facts: { label: string; value: string }[];
  products?: { title: string; text: string; link?: { label: string; url: string } }[];
  amenities?: string[];
  website?: { label: string; url: string };
  note?: string;
};

export const PROJECT_DETAILS: Record<string, ProjectDetails> = {
  "proj-1": {
    intro:
      "MGH Pakistan at Mangla is Pakistan's first and biggest natural lake view housing project, on 7 KM Mangla Gaddari Road, Mangla Cantt, Jhelum. Anngan is a Platinum partner of the project.",
    // PICTORIAL GALLERY 26 Nov 2026 (user order): real photos only,
    // in story order, short plain captions. The old night photo,
    // mgh-precinct-02-night.jpg, is a CGI render, not a real photo,
    // so it is out of the gallery. The two new photos are real
    // Wikimedia Commons photographs of Mangla Dam and Mangla Lake,
    // read by eye before use. The sunset photo was square, so it
    // rendered small with big white bars in its 16/10 box; the
    // gallery now uses mgh-mangla-lake-sunset-wide.jpg, the same
    // photo centre-cropped to 1600x1000 (30 Nov 2026, read by eye:
    // horizon, lake and golden shore all survive). The original
    // square file is kept in the repo. The gallery photos are all
    // 16:10 now (30 Nov 2026): mgh-lake-aerial and mgh-precinct-01
    // are centre-cropped to 1080x675; the originals are kept and
    // still used on the home page and cards. Serene Farm Houses was
    // removed from this gallery 4 Dec 2026 (user order); its photo
    // file stays in the repo, unused. The map and the allotment
    // letter stay in this list but render in their own rows, not in
    // the photo grid.
    photos: [
      { file: "mgh-lake-aerial-16x10.jpg", caption: "Mangla Lake" },
      { file: "mgh-mangla-dam-aerial.jpg", caption: "Mangla Dam" },
      { file: "mgh-precinct-01-16x10.jpg", caption: "Precinct 01" },
      { file: "mgh-mangla-lake-sunset-wide.jpg", caption: "Lake at sunset" },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796667307/mgh-gallery-01.jpg", caption: "MGH Pakistan meeting" },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796667837/mgh-gallery-02.jpg", caption: "Project discussion" },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796667841/mgh-gallery-03.jpg", caption: "MGH Pakistan office" },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796667844/mgh-gallery-04.jpg", caption: "Team meeting" },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796667847/mgh-gallery-05.jpg", caption: "At the MGH Pakistan office" },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796667850/mgh-gallery-06.jpg", caption: "MGH Pakistan team" },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796667853/mgh-gallery-07.jpg", caption: "MGH Pakistan meeting" },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796667855/mgh-gallery-08.jpg", caption: "Signing documents" },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796667858/mgh-gallery-09.jpg", caption: "Project discussion" },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796667415/mgh-gallery-10.jpg", caption: "MGH Pakistan team" },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796667860/mgh-gallery-11.jpg", caption: "MGH Pakistan team" },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796667863/mgh-gallery-12.jpg", caption: "MGH Pakistan meeting" },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796667865/mgh-gallery-13.jpg", caption: "Team meeting" },
      { file: "mgh-map.jpg", caption: "MGH map" },
      { file: "mgh-zamindar-file.jpg", caption: "Zamindar File letter" },
    ],
    facts: [
      { label: "Location", value: "7 KM Mangla Gaddari Road, Mangla Cantt, Jhelum" },
      { label: "Developer office", value: "98D Commercial Broadway, DHA Phase 8, Lahore" },
      { label: "Project phone", value: "0304 1110644" },
      { label: "Precincts", value: "Precincts 01 to 06" },
      { label: "Anngan role", value: "Platinum partner" },
    ],
    products: [
      {
        title: "Zamindar File",
        text: "10% quota in balloting. Rates change with the market, ask the team for today's rate.",
      },
      {
        title: "Affidavit MGH",
        text: "A file product of MGH Pakistan at Mangla, marketed by Anngan. Call +92 3008523399 for today's rate.",
      },
    ],
    amenities: [
      "Parasailing",
      "Jet ski",
      "Golf club",
      "Boating",
      "Fishing",
      "Horse riding",
      "Hospital",
      "School",
      "Supermarket",
      "Smart homes",
      "Power backup",
    ],
    website: { label: "mghpakistan.com", url: "https://mghpakistan.com" },
  },
  "proj-2": {
    intro:
      "Global Homes (Zam Zam City), an LDA approved residential project near Quaid-e-Azam Interchange, Lahore, marketed by Anngan.",
    photos: [
      { file: "global-zamzam-2.jpg", caption: "Zam Zam City, Lahore" },
      { file: "global-zamzam-location.jpg", caption: "Zam Zam City location map" },
    ],
    facts: [
      { label: "Location", value: "Near Quaid-e-Azam Interchange, Lahore" },
      { label: "Approval", value: "LDA approved" },
      { label: "Website", value: "No own website, updates via Facebook" },
    ],
    note: "No prices or payment plan are published for this project on the Anngan site. Call the office for the latest files and prices.",
  },
  "proj-3": {
    intro:
      "Al Ghani Garden Phase 7 Lahore by Al Ghani Developers, Bhaini Road, Lahore. TMA approval LGU50/64.",
    photos: [
      { file: "alghani-hero.jpeg", caption: "Al Ghani Garden Phase 7, Lahore." },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796667988/alghani-olive-plan-20261207.jpg", caption: "Olive payment plan" },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796668068/alghani-masterplan-20261207.jpg", caption: "Master plan by Meinhardt" },
      { file: "https://res.cloudinary.com/jnlwr71e/image/upload/v1796668001/alghani-eastblock-plan-20261207.jpg", caption: "East Block payment plan" },
      { file: "alghani-anngan.jpg", caption: "Al Ghani Garden Phase 7 location map, from Anngan." },
    ],
    facts: [
      { label: "Location", value: "Bhaini Road, Lahore" },
      { label: "Developer", value: "Al Ghani Developers" },
      { label: "Approval", value: "TMA LGU50/64" },
      { label: "UAN", value: "042 111 116 117" },
      { label: "Master plan", value: "Meinhardt" },
      { label: "Nearby", value: "Orange Train 8 min, Ring Road 8 min, Airport 15 min, DHA Phase 8 15 min, Cantt 15 min, Mall Road 18 min" },
    ],
    products: [
      {
        title: "Olive - Residential Plots",
        text: "42 monthly installments. Cost of land only, development charges extra. 3 Marla: total 1,125,000, booking 225,000, 9,000 per month, balloting 225,000, possession 297,000. 5 Marla: total 1,750,000, booking 350,000, 15,000 per month, balloting 350,000, possession 420,000. 10 Marla: total 3,200,000, booking 640,000, 30,000 per month, balloting 640,000, possession 660,000. 1 Kanal: total 6,000,000, booking 1,200,000, 60,000 per month, balloting 1,200,000, possession 1,080,000.",
      },
      {
        title: "East Block - On Ground Plots",
        text: "3-year payment plan. Cost of land only, development charges extra. Registry and Intiqaal available. TMA approved housing society. From PKR 18,000 monthly installments. 3 Marla: total PKR 1,725,000, booking PKR 485,000, 18,000 per month, possession PKR 592,000. 5 Marla: total PKR 2,750,000, booking PKR 735,000, 30,500 per month, possession PKR 917,000. 8 Marla: total PKR 4,200,000, booking PKR 1,050,000, 55,500 per month, possession PKR 1,152,000. 10 Marla: total PKR 5,250,000, booking PKR 1,235,000, 62,000 per month, possession PKR 1,783,000.",
      },
      // Named blocks added 31 Dec 2026 (owner order). Official
      // spelling Zavia. No figures are published for Awami or
      // Zavia here: sizes and wording only, plus the official
      // Al Ghani block pages. Olive and East Block figures above
      // are unchanged exactly.
      {
        title: "Awami Block",
        text: "Budget 3 and 5 Marla plots in Al Ghani Garden Phase 7. No Awami Block prices are published on this site. Call +92 3008523399 for the latest availability.",
        link: { label: "Official Awami Block page", url: "https://alghani.com.pk/awami-block/" },
      },
      {
        title: "Zavia Block",
        text: "Affordable plots on installments in Al Ghani Garden Phase 7. No Zavia Block prices are published on this site. Call +92 3008523399 for the latest availability.",
        link: { label: "Official Zavia Block page", url: "https://alghani.com.pk/zavia-block/" },
      },
    ],
    amenities: ["Central Park", "Medical Complex", "Eco Community", "School", "Gated Community"],
    website: { label: "alghani.com.pk", url: "https://alghani.com.pk" },
    note: "Payment plans above are cost of land only, development charges extra. Call the office for the latest files and prices.",
  },
  "proj-6": {
    intro:
      "Pak China Grain Market, Multan, is a commercial grain market project of Vital Developers, marketed by Future Zameen Marketing (Pvt) Ltd. It has no own working website, updates come through its Facebook page.",
    photos: [],
    facts: [
      { label: "Location", value: "Shujabad Road, Multan" },
      { label: "Size", value: `${GRAIN_MARKET.acres} acres, ${GRAIN_MARKET.shops} shops` },
      { label: "Developer", value: "Vital Developers" },
      { label: "Status", value: "Sold Out" },
      { label: "Down payment", value: "25% down payment, 3-year easy installment plan" },
    ],
    note: "Shop sizes, prices and rent are from the project's 2026 marketing posts.",
  },
  "proj-7": {
    intro:
      "Kashmir Modern City by Al-Baari. Sold out. No own website, updates via Facebook and Instagram.",
    // Gallery photos are 16:10 (30 Nov 2026). kmc-01 reuses
    // kmc-01-16x10.jpg, the same photo padded with edge-sampled
    // sky and sand bands (logos whole, already the project card
    // cover). kmc-02 and kmc-03 are padded the same way to
    // 1200x750; a width crop would cut the anngan.com and Modern
    // City logos in the top corners. The originals are kept.
    photos: [
      { file: "kmc-01-16x10.jpg", caption: "Kashmir Modern City" },
      { file: "kmc-02-16x10.jpg", caption: "Kashmir Modern City" },
      { file: "kmc-03-16x10.jpg", caption: "Kashmir Modern City" },
      { file: "kmc-map.jpg", caption: "Kashmir Modern City master plan" },
    ],
    facts: [
      { label: "Location", value: "Mirpur, Kashmir" },
      { label: "Developer", value: "Al-Baari" },
      { label: "Status", value: "Sold Out" },
      { label: "Category", value: "Housing" },
      { label: "Website", value: "No own website, updates via Facebook and Instagram" },
    ],
    note: "This project is sold out. Call the office if you want to be told about resale files or the next launch.",
  },
};
