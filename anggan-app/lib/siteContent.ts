// Site content the office edits in /admin (hero, banners, About
// story, Our Team, header, footer, home sections, societies,
// companies, contact, legal pages). Stored on the settings/office
// document in Firestore, which the published rules already allow the
// public to read and only the office to write, so no rule change and
// no redeploy is needed for an edit to show on the live site. When
// Firestore has no value yet, the seed defaults apply, so the site
// works before the office edits anything.
// IMAGES: every image field accepts a file already on the site
// ("/img/...") or a full http(s) URL. Photo UPLOAD is wired in
// lib/upload.ts (Cloudinary free tier, unsigned preset, no card, no
// Blaze). Until the owner creates the free Cloudinary account and
// preset, uploads show a clear setup message and the URL field stays
// the way to set a photo. Never a fake upload, never a local-only path
// the live site cannot serve.
import { getSettings, saveSettings } from "./db";
import {
  DEFAULT_ABOUT_FAQ,
  DEFAULT_ABOUT_FILES_IMG,
  DEFAULT_ABOUT_FILES_NOTE,
  DEFAULT_ABOUT_INTRO,
  DEFAULT_ABOUT_STORY,
  DEFAULT_ABOUT_VIDEOS,
  DEFAULT_BANNER_IMAGES,
  DEFAULT_CITY_CARDS,
  DEFAULT_COMPANIES,
  DEFAULT_CONTACT_INTRO,
  DEFAULT_FOOTER_ABOUT,
  DEFAULT_FOOTER_COPYRIGHT,
  DEFAULT_HERO_SLIDES,
  DEFAULT_HERO_TAGLINE,
  DEFAULT_HERO_TITLE,
  DEFAULT_HOME_HEADINGS,
  DEFAULT_HOME_MGH_TEXT,
  DEFAULT_HOME_MGH_TITLE,
  DEFAULT_HOME_SOCIETIES,
  DEFAULT_LEGAL_DISCLAIMER,
  DEFAULT_LEGAL_PRIVACY,
  DEFAULT_LEGAL_TERMS,
  DEFAULT_SOCIAL_LINKS,
  DEFAULT_SOCIETIES,
  DEFAULT_SOCIETIES_INTRO,
  DEFAULT_SOCIETIES_TITLE,
  DEFAULT_TEAM,
  DEFAULT_IT_TEAM,
  DEFAULT_SALES_CONTACT,
  SOCIETY_CITY_SLUGS,
  societySlug,
  AboutFaq,
  AboutVideo,
  CityCard,
  CompanyCard,
  HeroSlide,
  HomeHeadings,
  HomeSocietyChip,
  OfficeSettings,
  SocialLink,
  SocietyGuide,
  TeamMember,
} from "./seed";

export type SiteContent = {
  heroTitle: string;
  heroTagline: string;
  heroSlides: HeroSlide[];
  bannerImages: HeroSlide[];
  aboutStory: string;
  team: TeamMember[];
  itTeam: TeamMember[];
  salesContactName: string;
  salesContactRole: string;
  salesContactPhone: string;
  salesContactPhoto: string;
  ceoPhoto: string;
  socialLinks: SocialLink[];
  footerAbout: string;
  footerCopyright: string;
  cityCards: CityCard[];
  homeHeadings: HomeHeadings;
  homeMghTitle: string;
  homeMghText: string;
  homeSocieties: HomeSocietyChip[];
  societies: SocietyGuide[];
  societiesTitle: string;
  societiesIntro: string;
  aboutIntro: string;
  aboutVideos: AboutVideo[];
  aboutFaq: AboutFaq[];
  aboutFilesImg: string;
  aboutFilesNote: string;
  companies: CompanyCard[];
  contactIntro: string;
  legalPrivacy: string;
  legalTerms: string;
  legalDisclaimer: string;
  // Top navbar sections hidden by the office in /admin. Labels are
  // the navbar labels (TOOLS, BLOGS, AGENCIES, ...). HOME is never
  // hidden, so navigation can never be broken from here. BLOGS is
  // hidden by default, as before, until the office turns it on.
  navHidden: string[];
};

// CEO PHOTO 12 Dec 2026: the user ordered the new CEO photo (beige
// suit, sent 7 Dec and re-sent 12 Dec) on About and everywhere the
// CEO photo shows. The stored settings/office still has ceoPhoto
// empty and the old team photo path, and stored values win over
// seed, so the new photo is applied here as a migration, same
// pattern as the hero slide and team migrations below. An
// office-set photo in /admin still wins: only the empty ceoPhoto
// and the exact old team photo path are replaced. The URL comes
// from the seed team-cheema member, so there is one source for it.
const NEW_CEO_PHOTO =
  DEFAULT_TEAM.find((m) => m.id === "team-cheema")?.photoUrl || "";

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroTitle: DEFAULT_HERO_TITLE,
  heroTagline: DEFAULT_HERO_TAGLINE,
  heroSlides: DEFAULT_HERO_SLIDES,
  bannerImages: DEFAULT_BANNER_IMAGES,
  aboutStory: DEFAULT_ABOUT_STORY,
  team: DEFAULT_TEAM,
  itTeam: DEFAULT_IT_TEAM,
  salesContactName: DEFAULT_SALES_CONTACT.name,
  salesContactRole: DEFAULT_SALES_CONTACT.role,
  salesContactPhone: DEFAULT_SALES_CONTACT.phone,
  salesContactPhoto: DEFAULT_SALES_CONTACT.photo,
  // New CEO photo (12 Dec 2026 order). When the office sets a photo
  // link in /admin, home and About both use that instead.
  ceoPhoto: NEW_CEO_PHOTO,
  socialLinks: DEFAULT_SOCIAL_LINKS,
  footerAbout: DEFAULT_FOOTER_ABOUT,
  footerCopyright: DEFAULT_FOOTER_COPYRIGHT,
  cityCards: DEFAULT_CITY_CARDS,
  homeHeadings: DEFAULT_HOME_HEADINGS,
  homeMghTitle: DEFAULT_HOME_MGH_TITLE,
  homeMghText: DEFAULT_HOME_MGH_TEXT,
  homeSocieties: DEFAULT_HOME_SOCIETIES,
  societies: DEFAULT_SOCIETIES,
  societiesTitle: DEFAULT_SOCIETIES_TITLE,
  societiesIntro: DEFAULT_SOCIETIES_INTRO,
  aboutIntro: DEFAULT_ABOUT_INTRO,
  aboutVideos: DEFAULT_ABOUT_VIDEOS,
  aboutFaq: DEFAULT_ABOUT_FAQ,
  aboutFilesImg: DEFAULT_ABOUT_FILES_IMG,
  aboutFilesNote: DEFAULT_ABOUT_FILES_NOTE,
  companies: DEFAULT_COMPANIES,
  contactIntro: DEFAULT_CONTACT_INTRO,
  legalPrivacy: DEFAULT_LEGAL_PRIVACY,
  legalTerms: DEFAULT_LEGAL_TERMS,
  legalDisclaimer: DEFAULT_LEGAL_DISCLAIMER,
  navHidden: ["BLOGS"],
};

// A stored slide is usable only when it has a real image URL.
// Accepts "/img/..." (a file already in the repo) or a full http(s)
// URL the office pasted in. Anything else is dropped, never rendered.
export function cleanSlides(rows: unknown): HeroSlide[] {
  if (!Array.isArray(rows)) return [];
  const out: HeroSlide[] = [];
  for (const r of rows) {
    if (!r || typeof r !== "object") continue;
    const src = String((r as { src?: unknown }).src || "").trim();
    if (!src) continue;
    if (!src.startsWith("/img/") && !src.startsWith("http://") && !src.startsWith("https://")) continue;
    out.push({ src, alt: String((r as { alt?: unknown }).alt || "").trim() || "Anngan project photo" });
  }
  return out;
}

function cleanTeam(rows: unknown): TeamMember[] {
  if (!Array.isArray(rows)) return [];
  const out: TeamMember[] = [];
  for (const r of rows) {
    if (!r || typeof r !== "object") continue;
    const name = String((r as { name?: unknown }).name || "").trim();
    if (!name) continue;
    out.push({
      id: String((r as { id?: unknown }).id || "team-" + out.length),
      name,
      role: String((r as { role?: unknown }).role || "").trim(),
      photoUrl: String((r as { photoUrl?: unknown }).photoUrl || "").trim(),
      photoPos: String((r as { photoPos?: unknown }).photoPos || "").trim(),
      linkedinUrl: String((r as { linkedinUrl?: unknown }).linkedinUrl || "").trim(),
    });
  }
  return out;
}

export function cleanSocialLinks(rows: unknown): SocialLink[] {
  if (!Array.isArray(rows)) return [];
  const out: SocialLink[] = [];
  for (const r of rows) {
    if (!r || typeof r !== "object") continue;
    const label = String((r as { label?: unknown }).label || "").trim();
    const href = String((r as { href?: unknown }).href || "").trim();
    if (!label || !href) continue;
    out.push({ label, href });
  }
  return out;
}

export function cleanCityCards(rows: unknown): CityCard[] {
  if (!Array.isArray(rows)) return [];
  const out: CityCard[] = [];
  for (const r of rows) {
    if (!r || typeof r !== "object") continue;
    const name = String((r as { name?: unknown }).name || "").trim();
    const img = String((r as { img?: unknown }).img || "").trim();
    if (!name || !img) continue;
    const kind = String((r as { kind?: unknown }).kind || "listings");
    const card: CityCard = {
      name,
      landmark: String((r as { landmark?: unknown }).landmark || "").trim(),
      img,
      alt: String((r as { alt?: unknown }).alt || "").trim() || name,
      href: String((r as { href?: unknown }).href || "").trim() || "/properties",
      kind: kind === "project" ? "project" : kind === "all" ? "all" : "listings",
      sub: String((r as { sub?: unknown }).sub || "").trim(),
      pos: String((r as { pos?: unknown }).pos || "").trim(),
    };
    // CITY MAPPING FIX 31 Dec 2026 (owner order): the stored home
    // card labelled "Kashmir" links to Kashmir Modern City, whose
    // real place is Mirpur. Exact-match migration only: the old
    // name and project link must both match, and the photo and
    // landmark swap only when they are still the old defaults, so
    // an office edit in /admin is never overwritten.
    if (card.name === "Kashmir" && card.href === "/projects/proj-7") {
      card.name = "Mirpur";
      if (card.img === "city-kashmir-neelum.jpg") {
        card.img = "kmc-01-16x10.jpg";
        card.alt = "Kashmir Modern City, Mirpur";
      }
      if (card.landmark === "Sharda, Neelum Valley") card.landmark = "Kashmir Modern City";
    }
    out.push(card);
  }
  return out;
}

export function cleanSocieties(rows: unknown): SocietyGuide[] {
  if (!Array.isArray(rows)) return [];
  const out: SocietyGuide[] = [];
  for (const r of rows) {
    if (!r || typeof r !== "object") continue;
    const name = String((r as { name?: unknown }).name || "").trim();
    if (!name) continue;
    // CITY MAPPING FIX 31 Dec 2026 (owner order): keep the stored
    // city list when the office has set one (valid gateway slugs
    // only). Stored societies saved before this fix have no city
    // list, so fill it from the matching seed society by exact
    // name slug: MGH Pakistan gets Mangla, Kashmir Modern City
    // gets Mirpur, Bahria Town gets Lahore and Rawalpindi. A
    // society the office added itself keeps exactly what was
    // stored, never a guessed city.
    const storedCities = Array.isArray((r as { cities?: unknown }).cities)
      ? ((r as { cities: unknown[] }).cities
          .map((c) => String(c || "").trim().toLowerCase())
          .filter((c) => (SOCIETY_CITY_SLUGS as readonly string[]).includes(c)) as string[])
      : [];
    const seedCities =
      DEFAULT_SOCIETIES.find((s) => societySlug(s.name) === societySlug(name))?.cities || [];
    out.push({
      name,
      note: String((r as { note?: unknown }).note || "").trim(),
      href: String((r as { href?: unknown }).href || "").trim() || "/contact",
      label: String((r as { label?: unknown }).label || "").trim() || "Open",
      img: String((r as { img?: unknown }).img || "").trim(),
      caption: String((r as { caption?: unknown }).caption || "").trim() || name,
      contain: Boolean((r as { contain?: unknown }).contain),
      status: ["Available", "Coming Soon", "Sold Out"].includes(String((r as { status?: unknown }).status || "")) ? (String((r as { status?: unknown }).status) as "Available" | "Coming Soon" | "Sold Out") : "Available",
      cities: storedCities.length > 0 ? storedCities : seedCities,
    });
  }
  return out;
}

export function cleanVideos(rows: unknown): AboutVideo[] {
  if (!Array.isArray(rows)) return [];
  const out: AboutVideo[] = [];
  for (const r of rows) {
    if (!r || typeof r !== "object") continue;
    const id = String((r as { id?: unknown }).id || "").trim();
    if (!id) continue;
    out.push({
      id,
      title: String((r as { title?: unknown }).title || "").trim() || "Anngan video",
      views: String((r as { views?: unknown }).views || "").trim(),
      date: String((r as { date?: unknown }).date || "").trim(),
    });
  }
  return out;
}

export function cleanFaq(rows: unknown): AboutFaq[] {
  if (!Array.isArray(rows)) return [];
  const out: AboutFaq[] = [];
  for (const r of rows) {
    if (!r || typeof r !== "object") continue;
    const q = String((r as { q?: unknown }).q || "").trim();
    if (!q) continue;
    out.push({ q, a: String((r as { a?: unknown }).a || "").trim() });
  }
  return out;
}

export function cleanHomeSocieties(rows: unknown): HomeSocietyChip[] {
  if (!Array.isArray(rows)) return [];
  const out: HomeSocietyChip[] = [];
  for (const r of rows) {
    if (!r || typeof r !== "object") continue;
    const name = String((r as { name?: unknown }).name || "").trim();
    const img = String((r as { img?: unknown }).img || "").trim();
    if (!name || !img) continue;
    out.push({ name, img, href: String((r as { href?: unknown }).href || "").trim() || "/properties" });
  }
  return out;
}

export function cleanCompanies(rows: unknown): CompanyCard[] {
  if (!Array.isArray(rows)) return [];
  const out: CompanyCard[] = [];
  for (const r of rows) {
    if (!r || typeof r !== "object") continue;
    const storedName = String((r as { name?: unknown }).name || "").trim();
    if (!storedName) continue;
    // RENAME 31 Dec 2026 (owner order): Angan Tech becomes Anngan
    // Tech everywhere visitor-visible. Stored companies win over
    // seed, so the exact old name and link label are migrated
    // here. Any other office-edited value is preserved exactly.
    // No Firestore write happens here; the next office save in
    // /admin persists the renamed card.
    const name = storedName === "Angan Tech" ? "Anngan Tech" : storedName;
    const storedLabel = String((r as { linkLabel?: unknown }).linkLabel || "").trim();
    out.push({
      id: String((r as { id?: unknown }).id || "company-" + out.length),
      name,
      desc: String((r as { desc?: unknown }).desc || "").trim(),
      href: String((r as { href?: unknown }).href || "").trim() || "/contact",
      linkLabel:
        storedLabel === "Open Angan Tech"
          ? "Open Anngan Tech"
          : storedLabel || "Contact the office",
    });
  }
  return out;
}

const NAV_TOGGLE_LABELS = ["PROJECTS", "PROPERTIES", "SOCIETIES GUIDE", "AGENCIES", "BLOGS", "TOOLS", "ANNGAN COMPANIES", "ABOUT US", "CONTACT"];

export { NAV_TOGGLE_LABELS };

export function cleanNavHidden(v: unknown): string[] {
  if (!Array.isArray(v)) return ["BLOGS"];
  const out = v.filter((x): x is string => typeof x === "string" && NAV_TOGGLE_LABELS.includes(x.toUpperCase()));
  return out.map((x) => x.toUpperCase());
}

function cleanHeadings(v: unknown): HomeHeadings {  const d = DEFAULT_HOME_HEADINGS;
  if (!v || typeof v !== "object") return d;
  const t = (k: keyof HomeHeadings) => String((v as Record<string, unknown>)[k] || "").trim() || d[k];
  return { browseCities: t("browseCities"), featured: t("featured"), societies: t("societies"), partnerAgencies: t("partnerAgencies"), ourProjects: t("ourProjects"), whoIsAnngan: t("whoIsAnngan") };
}

// TEAM MIGRATION 26 Nov 2026: the office saved the team once, so
// the stored settings/office document still lists Cheema as "CEO".
// The seed defaults alone cannot change them, because a stored list
// wins over the defaults. A stored member keeps its own name and any
// photo the office set, but a missing photo is filled from the
// matching seed member, and a stored "CEO" role for team-cheema
// becomes "Chairman and Chief Executive Officer" (user order 26 Nov
// 2026). PHOTO AND ROLE UPDATE 12 Dec 2026: the stored old CEO and
// Talha team photo paths are swapped for the new seed photos, and
// Talha's stored "Director Call Center" role becomes "Director IT
// & Marketing" (user confirmed 12 Dec 2026). Any other stored
// member (an office customisation) is kept exactly as stored.
const REPLACED_TEAM_PHOTOS: Record<string, string> = {
  "team-cheema": "/img/ceo-team.jpg",
  "team-talha": "/img/team-talha.jpg",
  // Aqil photo update 1 Jan 2027 (owner order): stored copy of
  // the first Aqil photo swaps to the new seed photo. Any other
  // office-set photo is preserved exactly.
  "team-aqil-mehmood": "/img/team-aqil-mehmood-20270101.jpg",
};
const REPLACED_TEAM_ROLES: Record<string, { from: string; to: string }> = {
  "team-cheema": { from: "CEO", to: "Chairman and Chief Executive Officer" },
  "team-talha": { from: "Director Call Center", to: "Director IT & Marketing" },
  // Spelling tidy 31 Dec 2026: capital O in stored role.
  "team-taha": { from: "Head Of Administration", to: "Head of Administration" },
};
// TEAM ADDITIONS 31 Dec 2026 (owner order): the stored team list
// wins over seed and the merge above only patches members that
// already exist, so the new main members would never show live.
// This allowlist appends exactly those seed members when their
// ids are missing from the stored list, in seed order, after the
// stored members. Office-edited members are preserved exactly, no
// blind overwrite, and no other seed member is ever appended. The
// same allowlist pattern gives the IT team its defaults when a
// stored IT list is partial. Owner correction the same day:
// Muhammad Haseeb sits in the IT team under Daud, AbdurRehman and
// Bilal Shah, so his id is on the IT allowlist, not the main one.
// If a stored main list already holds his exact id, that stored
// record is moved to the IT display below instead of showing in
// the main team. No Firestore write happens here; the next
// office save in /admin persists the merged lists.
const APPEND_MAIN_TEAM_IDS = ["team-raja-asim", "team-aqil-mehmood"];
const APPEND_IT_TEAM_IDS = ["it-daud-lashari", "it-abdurrehman", "it-bilal-shah", "team-muhammad-haseeb"];
const HASEEB_ID = "team-muhammad-haseeb";
function mergeTeamWithSeed(stored: TeamMember[], seed: TeamMember[], appendIds: string[] = []): TeamMember[] {
  const merged = stored.map((m) => {
    const s = seed.find((x) => x.id === m.id);
    if (!s) return m;
    const roleSwap = REPLACED_TEAM_ROLES[m.id];
    return {
      ...m,
      role: roleSwap && m.role.trim() === roleSwap.from ? roleSwap.to : m.role,
      // PHOTO MIGRATION 1 Jan 2027: a stored empty photo (or
      // empty card framing) for an exact seed id must not hide
      // the owner-supplied seed photo. An office-set photo or
      // framing still wins.
      photoUrl:
        REPLACED_TEAM_PHOTOS[m.id] === m.photoUrl
          ? s.photoUrl
          : m.photoUrl || s.photoUrl,
      photoPos: m.photoPos || s.photoPos,
    };
  });
  const have = new Set(merged.map((m) => m.id));
  for (const id of appendIds) {
    const s = seed.find((x) => x.id === id);
    if (s && !have.has(id)) merged.push({ ...s });
  }
  return merged;
}

// OUR STORY THIRD PARAGRAPH 31 Dec 2026 (owner order): the stored
// story wins over seed, so a stored copy of the exact old
// two-paragraph default would hide the new third paragraph live.
// Exact-match migration only: the stored text must equal the old
// default character for character (after the same trim applied to
// every stored story) to be replaced by the new default. Any
// office-edited story is preserved exactly, with no blind append.
// No Firestore write happens here; the next office save in /admin
// persists the migrated story.
const OLD_ABOUT_STORY =
  "ANNGAN.COM gives customers top-tier real estate solutions under one roof. We work every day to be Pakistan's trusted source for real estate.\n\nOur landmark projects are MGH Pakistan at Mangla, Kashmir Modern City and Global Homes Lahore.";
function migrateAboutStory(stored: string): string {
  const text = stored.trim();
  if (!text || text === OLD_ABOUT_STORY) return DEFAULT_ABOUT_STORY;
  return text;
}

// AFFIDAVIT FAQ 31 Dec 2026 (owner order): a stored FAQ list wins
// over seed, so the new Affidavit question would never show live.
// Exact-match append-missing only: the seed Affidavit entry is
// appended when no stored entry carries its exact question. A
// stored entry under that exact question, and every other stored
// entry, is preserved exactly as the office saved it.
const AFFIDAVIT_FAQ_QUESTION = "What is the MGH Affidavit File?";
function mergeAboutFaq(stored: AboutFaq[]): AboutFaq[] {
  if (stored.length === 0) return DEFAULT_ABOUT_FAQ;
  if (stored.some((f) => f.q === AFFIDAVIT_FAQ_QUESTION)) return stored;
  const entry = DEFAULT_ABOUT_FAQ.find((f) => f.q === AFFIDAVIT_FAQ_QUESTION);
  return entry ? [...stored, entry] : stored;
}

export function siteContentFromSettings(s: OfficeSettings): SiteContent {
  const heroSlides = cleanSlides(s.heroSlides);
  const bannerImages = cleanSlides(s.bannerImages);
  const team = cleanTeam(s.team);
  const itTeam = cleanTeam(s.itTeam);
  const socialLinks = cleanSocialLinks(s.socialLinks);
  const cityCards = cleanCityCards(s.cityCards);
  const societies = cleanSocieties(s.societies);
  const aboutVideos = cleanVideos(s.aboutVideos);
  const aboutFaq = cleanFaq(s.aboutFaq);
  const companies = cleanCompanies(s.companies);
  const homeSocieties = cleanHomeSocieties(s.homeSocieties);
  // HASEEB PLACEMENT 31 Dec 2026 (owner correction): Muhammad
  // Haseeb belongs to the IT team under Daud, AbdurRehman and
  // Bilal Shah. A stored main list holding his exact id has that
  // record moved to the IT display, keeping its stored name, role
  // and photo; the main display never shows him. Haseeb is placed
  // directly after Bilal Shah in the IT order.
  const storedHaseeb = team.find((m) => m.id === HASEEB_ID);
  const mainStored = team.filter((m) => m.id !== HASEEB_ID);
  const itSeed = storedHaseeb
    ? DEFAULT_IT_TEAM.map((m) =>
        m.id === HASEEB_ID
          ? {
              ...m,
              ...storedHaseeb,
              name: storedHaseeb.name || m.name,
              role: storedHaseeb.role || m.role,
              // PHOTO MIGRATION 1 Jan 2027: a stored empty photo
              // must not hide the owner-supplied seed photo. An
              // office-set photo still wins.
              photoUrl: storedHaseeb.photoUrl || m.photoUrl,
            }
          : m
      )
    : DEFAULT_IT_TEAM;
  const mergedMain =
    mainStored.length > 0 ? mergeTeamWithSeed(mainStored, DEFAULT_TEAM, APPEND_MAIN_TEAM_IDS) : DEFAULT_TEAM;
  const mergedIt =
    itTeam.length > 0 ? mergeTeamWithSeed(itTeam, itSeed, APPEND_IT_TEAM_IDS) : itSeed.map((m) => ({ ...m }));
  const haseeb = mergedIt.find((m) => m.id === HASEEB_ID);
  const itWithoutHaseeb = mergedIt.filter((m) => m.id !== HASEEB_ID);
  const bilalIndex = itWithoutHaseeb.findIndex((m) => m.id === "it-bilal-shah");
  const orderedIt = haseeb
    ? [
        ...itWithoutHaseeb.slice(0, bilalIndex >= 0 ? bilalIndex + 1 : itWithoutHaseeb.length),
        haseeb,
        ...itWithoutHaseeb.slice(bilalIndex >= 0 ? bilalIndex + 1 : itWithoutHaseeb.length),
      ]
    : itWithoutHaseeb;
  return {
    heroTitle: (s.heroTitle || "").trim() || DEFAULT_HERO_TITLE,
    heroTagline: (s.heroTagline || "").trim() || DEFAULT_HERO_TAGLINE,
    // QUALITY MIGRATION 25 Nov 2026: the office saved the old hero
    // slides once, so the stored settings/office document still lists
    // the two blurry slides (Bahria Sky 630px, Neelum 1000px). The
    // seed defaults alone cannot change them, because a stored list
    // wins over the defaults. A stored slide that is one of the two
    // replaced photos is swapped for its high-resolution replacement
    // here, so the site shows the sharp photos and the office sees
    // the same list in /admin. Any other stored slide (an office
    // customisation) is kept exactly as stored.
    heroSlides: heroSlides.length > 0 ? migrateHeroSlides(heroSlides) : DEFAULT_HERO_SLIDES,
    bannerImages: bannerImages.length > 0 ? bannerImages : DEFAULT_BANNER_IMAGES,
    aboutStory: migrateAboutStory(s.aboutStory || ""),
    // MAIN TEAM 25 Nov 2026: same fallback as before, a stored
    // empty team list (saved when Our Team was empty) must not hide
    // the main team defaults. Any stored non-empty list wins, with
    // the 26 Nov 2026 team migration applied (photos filled, "CEO"
    // becomes "Chairman and Chief Executive Officer").
    team: mergedMain,
    // IT TEAM 31 Dec 2026: no stored IT list exists yet, so the
    // seed defaults show. A stored list wins, with any missing
    // allowlisted IT member appended, same pattern as main team,
    // and Haseeb ordered after Bilal Shah as computed above.
    itTeam: orderedIt,
    // SALES CONTACT 31 Dec 2026: stored values win when the
    // office has set them; empty stored fields fall back to the
    // owner-supplied defaults, exact defaults only.
    salesContactName: (s.salesContactName || "").trim() || DEFAULT_SALES_CONTACT.name,
    salesContactRole: (s.salesContactRole || "").trim() || DEFAULT_SALES_CONTACT.role,
    salesContactPhone: (s.salesContactPhone || "").trim() || DEFAULT_SALES_CONTACT.phone,
    // SALES CONTACT PHOTO 1 Jan 2027: a stored empty photo must
    // not hide the owner-supplied Raja Asim portrait. An
    // office-set photo in /admin still wins.
    salesContactPhoto: (s.salesContactPhoto || "").trim() || DEFAULT_SALES_CONTACT.photo,
    // CEO PHOTO 12 Dec 2026: stored ceoPhoto is empty, so the new
    // CEO photo applies on home and About. An office-set photo in
    // /admin still wins.
    ceoPhoto: (s.ceoPhoto || "").trim() || NEW_CEO_PHOTO,
    socialLinks: socialLinks.length > 0 ? socialLinks : DEFAULT_SOCIAL_LINKS,
    footerAbout: (s.footerAbout || "").trim() || DEFAULT_FOOTER_ABOUT,
    footerCopyright: (s.footerCopyright || "").trim() || DEFAULT_FOOTER_COPYRIGHT,
    cityCards: cityCards.length > 0 ? cityCards : DEFAULT_CITY_CARDS,
    homeHeadings: cleanHeadings(s.homeHeadings),
    homeMghTitle: (s.homeMghTitle || "").trim() || DEFAULT_HOME_MGH_TITLE,
    homeMghText: ((s.homeMghText || "").trim() || DEFAULT_HOME_MGH_TEXT).replace(
      "7KM Mangla Gaddari",
      "7 KM Mangla Gaddari"
    ),
    homeSocieties: homeSocieties.length > 0 ? homeSocieties : DEFAULT_HOME_SOCIETIES,
    societies: societies.length > 0 ? societies : DEFAULT_SOCIETIES,
    societiesTitle: (s.societiesTitle || "").trim() || DEFAULT_SOCIETIES_TITLE,
    societiesIntro: (s.societiesIntro || "").trim() || DEFAULT_SOCIETIES_INTRO,
    aboutIntro: (s.aboutIntro || "").trim() || DEFAULT_ABOUT_INTRO,
    // Spelling tidy 31 Dec 2026: exact stored video title hyphen.
    aboutVideos:
      aboutVideos.length > 0
        ? aboutVideos.map((v) =>
            v.title === "CEO Mahmood Cheema visits Al-Ghani Garden Phase 7, full briefing"
              ? { ...v, title: "CEO Mahmood Cheema visits Al Ghani Garden Phase 7, full briefing" }
              : v
          )
        : DEFAULT_ABOUT_VIDEOS,
    aboutFaq: mergeAboutFaq(aboutFaq),
    aboutFilesImg: (s.aboutFilesImg || "").trim() || DEFAULT_ABOUT_FILES_IMG,
    aboutFilesNote: (s.aboutFilesNote || "").trim() || DEFAULT_ABOUT_FILES_NOTE,
    companies: companies.length > 0 ? companies : DEFAULT_COMPANIES,
    contactIntro: (s.contactIntro || "").trim() || DEFAULT_CONTACT_INTRO,
    legalPrivacy: (s.legalPrivacy || "").trim() || DEFAULT_LEGAL_PRIVACY,
    legalTerms: (s.legalTerms || "").trim() || DEFAULT_LEGAL_TERMS,
    legalDisclaimer: (s.legalDisclaimer || "").trim() || DEFAULT_LEGAL_DISCLAIMER,
    navHidden: cleanNavHidden(s.navHidden),
  };
}

// QUALITY MIGRATION 25 Nov 2026, see siteContentFromSettings above.
// HERO FIX 2026-11-25 (user: "shit pic replace this pic"):
// alghani-aerial.jpg was a 560px CGI render with baked-in text, so a
// stored copy is swapped for the real Jasmine Block photo; and
// urban-drone.jpg was a 4-quadrant CGI collage, so a stored copy is
// dropped outright. Office custom slides are kept exactly.
const REPLACED_HERO_SLIDES: Record<string, HeroSlide> = {
  "/img/chinatown-bahria-sky.jpg": { src: "/img/hero-bahria-talwar.jpg", alt: "Talwar Chowk, Bahria Town, Lahore" },
  "/img/city-kashmir-neelum.jpg": { src: "/img/hero-sharda-valley.jpg", alt: "Sharda, Neelum Valley, Kashmir" },
  "/img/alghani-aerial.jpg": { src: "/img/hero-bahria-jasmine.jpg", alt: "Jasmine Block, Bahria Town, Lahore" },
};
const DROPPED_HERO_SLIDES = new Set(["/img/urban-drone.jpg"]);
export function migrateHeroSlides(rows: HeroSlide[]): HeroSlide[] {
  return rows
    .filter((r) => !DROPPED_HERO_SLIDES.has(r.src))
    .map((r) => REPLACED_HERO_SLIDES[r.src] || r);
}

export async function getSiteContent(): Promise<SiteContent> {
  try {
    return siteContentFromSettings(await getSettings());
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export async function saveSiteContent(c: SiteContent): Promise<void> {
  const s = await getSettings();
  await saveSettings({
    ...s,
    heroTitle: c.heroTitle.trim() || DEFAULT_HERO_TITLE,
    heroTagline: c.heroTagline.trim() || DEFAULT_HERO_TAGLINE,
    heroSlides: cleanSlides(c.heroSlides),
    bannerImages: cleanSlides(c.bannerImages),
    aboutStory: c.aboutStory.trim() || DEFAULT_ABOUT_STORY,
    team: cleanTeam(c.team),
    itTeam: cleanTeam(c.itTeam),
    salesContactName: c.salesContactName.trim(),
    salesContactRole: c.salesContactRole.trim(),
    salesContactPhone: c.salesContactPhone.trim(),
    salesContactPhoto: c.salesContactPhoto.trim(),
    ceoPhoto: (c.ceoPhoto || "").trim(),
    socialLinks: cleanSocialLinks(c.socialLinks),
    footerAbout: c.footerAbout.trim() || DEFAULT_FOOTER_ABOUT,
    footerCopyright: c.footerCopyright.trim() || DEFAULT_FOOTER_COPYRIGHT,
    cityCards: cleanCityCards(c.cityCards),
    homeHeadings: c.homeHeadings,
    homeMghTitle: c.homeMghTitle.trim() || DEFAULT_HOME_MGH_TITLE,
    homeMghText: c.homeMghText.trim() || DEFAULT_HOME_MGH_TEXT,
    homeSocieties: cleanHomeSocieties(c.homeSocieties),
    societies: cleanSocieties(c.societies),
    societiesTitle: c.societiesTitle.trim() || DEFAULT_SOCIETIES_TITLE,
    societiesIntro: c.societiesIntro.trim() || DEFAULT_SOCIETIES_INTRO,
    aboutIntro: c.aboutIntro.trim() || DEFAULT_ABOUT_INTRO,
    aboutVideos: cleanVideos(c.aboutVideos),
    aboutFaq: cleanFaq(c.aboutFaq),
    aboutFilesImg: c.aboutFilesImg.trim() || DEFAULT_ABOUT_FILES_IMG,
    aboutFilesNote: c.aboutFilesNote.trim() || DEFAULT_ABOUT_FILES_NOTE,
    companies: cleanCompanies(c.companies),
    contactIntro: c.contactIntro.trim() || DEFAULT_CONTACT_INTRO,
    legalPrivacy: c.legalPrivacy.trim() || DEFAULT_LEGAL_PRIVACY,
    legalTerms: c.legalTerms.trim() || DEFAULT_LEGAL_TERMS,
    legalDisclaimer: c.legalDisclaimer.trim() || DEFAULT_LEGAL_DISCLAIMER,
    navHidden: cleanNavHidden(c.navHidden),
  });
}

// Project card cover URL. A cardImg set in /admin can be a file
// already in public/img (stored as the file name) or a full http(s)
// URL the office pasted in. A full URL is used as-is, a file name is
// served from /img.
export function projectCardSrc(p: { cardImg?: string; img?: string }): string {
  const raw = (p.cardImg || p.img || "").trim();
  if (!raw) return "";
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  return "/img/" + raw.replace(/^\/img\//, "");
}

// Status badge text and colours, shared by home, /projects and the
// project detail page. Available shows no badge.
export function projectStatusLabel(status: string | undefined): string | null {
  if (status === "Sold Out") return "SOLD OUT";
  if (status === "Coming Soon") return "COMING SOON";
  return null;
}

// City card photo URL, same rule as projectCardSrc: a full URL is
// used as-is, a bare file name is served from /img.
export function cityCardSrc(img: string): string {
  const raw = (img || "").trim();
  if (!raw) return "";
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  return "/img/" + raw.replace(/^\/img\//, "");
}
