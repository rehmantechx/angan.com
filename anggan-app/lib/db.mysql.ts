// MySQL data layer (Phase 3). SERVER ONLY. Never import this file
// from browser code: it loads mysql2, a Node-only driver, and it
// reads the database password from server environment variables.
// The shared wrapper lib/db.ts loads this module with a dynamic
// import on the server only, when MYSQL_* is configured; the browser
// talks to the /api routes instead.
// Every function here mirrors the matching export in lib/db.ts, so
// the public site and the dashboard behave the same on MySQL as
// they do on Firestore. Seed constants from lib/seed.ts stay the
// fallback for rows the database does not have, exactly as the
// Firestore layer does.
import mysql from "mysql2/promise";
import type { Pool, RowDataPacket } from "mysql2/promise";
import {
  LISTINGS,
  PROJECTS,
  BLOGS,
  AGENCIES,
  SERVICES,
  SETTINGS,
  Listing,
  Project,
  Blog,
  Agency,
  Service,
  Enquiry,
  OfficeSettings,
} from "./seed";

// Office staff user, same shape as the Firestore users collection.
// (Defined here so this module stands alone; lib/db.firebase.ts
// carries the same type for the Firestore path.)
export type OfficeUser = { id: string; email: string; name: string; role: "Full access" | "Staff" | "View only" };

// True on the server when the MySQL connection is configured. The
// host defaults to localhost; user and database must be set. In the
// browser this is always false: the browser never sees these
// variables and must go through the /api routes.
export function mysqlOn(): boolean {
  if (typeof window !== "undefined") return false;
  return Boolean((process.env.MYSQL_DATABASE || "").trim() && (process.env.MYSQL_USER || "").trim());
}

let pool: Pool | null = null;
export function getPool(): Pool {
  if (pool) return pool;
  pool = mysql.createPool({
    host: (process.env.MYSQL_HOST || "localhost").trim() || "localhost",
    user: (process.env.MYSQL_USER || "").trim(),
    password: process.env.MYSQL_PASSWORD ?? "",
    database: (process.env.MYSQL_DATABASE || "").trim(),
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
  return pool;
}

// ---- Row helpers ----
// MariaDB stores JSON columns as LONGTEXT with a validity check, so
// mysql2 hands them back as strings. A real MySQL server hands them
// back parsed. Accept both, and fall back when the text is not valid
// JSON instead of failing the whole read.
function parseJson<T>(v: unknown, fallback: T): T {
  if (v === null || v === undefined) return fallback;
  if (typeof v === "string") {
    if (v.trim() === "") return fallback;
    try {
      return JSON.parse(v) as T;
    } catch {
      return fallback;
    }
  }
  return v as T;
}

// BIGINT comes back as a string, TINYINT as a number, BOOLEAN as 0/1.
function toNum(v: unknown): number {
  if (typeof v === "number") return v;
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
}
function toBool(v: unknown): boolean {
  return v === true || v === 1 || v === "1";
}

// Drop keys whose value is undefined, so spreading a stored row over
// a seed row never clobbers a seed value with undefined.
function dropUndefined<T extends Record<string, unknown>>(row: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) {
    if (v !== undefined) out[k] = v;
  }
  return out as T;
}

// A slug is only letters, numbers and single hyphens, lower case, at
// most 80 characters. Same rule as lib/db.ts normalizeSlug, kept here
// so this module never imports the shared wrapper.
export function normalizeSlug(v: string): string {
  return (v || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

type Row = RowDataPacket & Record<string, unknown>;

function mapListing(r: Row): Listing {
  return dropUndefined({
    id: String(r.id),
    title: String(r.title ?? ""),
    price: String(r.price ?? ""),
    n: toNum(r.n),
    beds: toNum(r.beds),
    baths: toNum(r.baths),
    size: String(r.size ?? ""),
    city: String(r.city ?? ""),
    loc: String(r.loc ?? ""),
    type: String(r.type ?? ""),
    status: r.status as Listing["status"],
    img: String(r.img ?? ""),
    photos: parseJson<string[] | undefined>(r.photos, undefined),
    badge: String(r.badge ?? ""),
    url: String(r.url ?? ""),
    liveStatus: r.liveStatus as Listing["liveStatus"],
    visible: toBool(r.visible),
    createdAt: String(r.createdAt ?? ""),
    submittedBy: r.submittedBy == null ? undefined : String(r.submittedBy),
    metaTitle: r.metaTitle == null ? undefined : String(r.metaTitle),
    metaDescription: r.metaDescription == null ? undefined : String(r.metaDescription),
    slug: r.slug == null ? undefined : String(r.slug),
  });
}

function mapProject(r: Row): Project {
  return dropUndefined({
    id: String(r.id),
    name: String(r.name ?? ""),
    loc: String(r.loc ?? ""),
    city: String(r.city ?? ""),
    page: String(r.page ?? ""),
    img: String(r.img ?? ""),
    note: String(r.note ?? ""),
    cardImg: r.cardImg == null ? undefined : String(r.cardImg),
    status: r.status == null ? undefined : (r.status as Project["status"]),
    details: r.details == null ? undefined : String(r.details),
    order: r.order == null ? undefined : toNum(r.order),
    metaTitle: r.metaTitle == null ? undefined : String(r.metaTitle),
    metaDescription: r.metaDescription == null ? undefined : String(r.metaDescription),
    slug: r.slug == null ? undefined : String(r.slug),
  });
}

function mapBlog(r: Row): Blog {
  return dropUndefined({
    id: String(r.id),
    date: String(r.date ?? ""),
    title: String(r.title ?? ""),
    url: String(r.url ?? ""),
    coverImg: r.coverImg == null ? undefined : String(r.coverImg),
    body: r.body == null ? undefined : String(r.body),
    metaTitle: r.metaTitle == null ? undefined : String(r.metaTitle),
    metaDescription: r.metaDescription == null ? undefined : String(r.metaDescription),
    slug: r.slug == null ? undefined : String(r.slug),
  });
}

function mapAgency(r: Row): Agency {
  return dropUndefined({
    id: String(r.id),
    name: String(r.name ?? ""),
    logo: String(r.logo ?? ""),
    logoUrl: r.logoUrl == null ? undefined : String(r.logoUrl),
    link: r.link == null ? undefined : String(r.link),
    order: r.order == null ? undefined : toNum(r.order),
  });
}

function mapService(r: Row): Service {
  return dropUndefined({
    id: String(r.id),
    name: String(r.name ?? ""),
    note: String(r.note ?? ""),
    page: String(r.page ?? ""),
    details: r.details == null ? undefined : String(r.details),
    order: r.order == null ? undefined : toNum(r.order),
  });
}

function mapEnquiry(r: Row): Enquiry {
  return {
    id: String(r.id),
    name: String(r.name ?? ""),
    phone: String(r.phone ?? ""),
    asked: String(r.asked ?? ""),
    how: String(r.how ?? ""),
    stage: r.stage as Enquiry["stage"],
    next: String(r.next ?? ""),
    date: String(r.date ?? ""),
  };
}

// Settings JSON columns, per db/schema.sql. Every other column is a
// plain string. A stored NULL means "not set", so it is left out and
// the seed default below applies.
const SETTINGS_JSON_COLUMNS = [
  "heroSlides",
  "bannerImages",
  "team",
  "itTeam",
  "socialLinks",
  "cityCards",
  "homeHeadings",
  "homeSocieties",
  "societies",
  "aboutVideos",
  "aboutFaq",
  "companies",
  "navHidden",
] as const;

function mapSettings(r: Row): OfficeSettings {
  const stored: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(r)) {
    if (k === "id" || v === null || v === undefined) continue;
    stored[k] = (SETTINGS_JSON_COLUMNS as readonly string[]).includes(k) ? parseJson(v, undefined) : v;
    if (stored[k] === undefined) delete stored[k];
  }
  return { ...SETTINGS, ...(stored as Partial<OfficeSettings>) };
}

function mapOfficeUser(r: Row): OfficeUser {
  return {
    id: String(r.id),
    email: String(r.email ?? ""),
    name: String(r.name ?? "") || String(r.email ?? ""),
    role: r.role === "Full access" || r.role === "Staff" ? r.role : "View only",
  };
}

// ---- Write helpers ----
// MySQL rejects undefined; convert it to NULL before every write,
// the same guard cleanForFirestore gives the Firestore layer.
function cleanRow(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) out[k] = v === undefined ? null : v;
  return out;
}

function jsonOrNull(v: unknown): string | null {
  if (v === undefined || v === null) return null;
  return JSON.stringify(v);
}

// INSERT ... ON DUPLICATE KEY UPDATE upserts by id. The slug columns
// are UNIQUE, so a slug that belongs to another row would silently
// overwrite that row instead of failing; check first and throw a
// clear error naming the clash.
async function assertSlugFree(table: string, id: string, slug: string | undefined): Promise<void> {
  if (!slug) return;
  const p = getPool();
  const [rows] = await p.execute<Row[]>(
    "SELECT id FROM `" + table + "` WHERE slug = ? AND id <> ? LIMIT 1",
    [slug, id]
  );
  if (rows.length > 0) {
    throw new Error("Slug '" + slug + "' is already used by another " + table.slice(0, -1) + ". Pick a different URL slug.");
  }
}

async function upsert(table: string, row: Record<string, unknown>): Promise<void> {
  const p = getPool();
  const cleaned = cleanRow(row);
  const cols = Object.keys(cleaned);
  const names = cols.map((c) => "`" + c + "`").join(", ");
  const placeholders = cols.map(() => "?").join(", ");
  const updates = cols
    .filter((c) => c !== "id")
    .map((c) => "`" + c + "` = VALUES(`" + c + "`)")
    .join(", ");
  const values = cols.map((c) => cleaned[c]) as (string | number | boolean | null)[];
  try {
    await p.execute(
      "INSERT INTO `" + table + "` (" + names + ") VALUES (" + placeholders + ") ON DUPLICATE KEY UPDATE " + updates,
      values as never
    );
  } catch (e) {
    const err = e as { code?: string; message?: string };
    if (err && err.code === "ER_DUP_ENTRY") {
      throw new Error("That URL slug is already used by another record. Pick a different URL slug.");
    }
    throw e;
  }
}

async function deleteById(table: string, id: string): Promise<void> {
  const p = getPool();
  await p.execute("DELETE FROM `" + table + "` WHERE id = ?", [id]);
}

async function selectAll<T>(table: string, map: (r: Row) => T, orderBy?: string): Promise<T[]> {
  const p = getPool();
  const [rows] = await p.execute<Row[]>(
    "SELECT * FROM `" + table + "`" + (orderBy ? " ORDER BY " + orderBy : "")
  );
  return rows.map(map);
}

async function selectById<T>(table: string, id: string, map: (r: Row) => T): Promise<T | null> {
  const p = getPool();
  const [rows] = await p.execute<Row[]>("SELECT * FROM `" + table + "` WHERE id = ? LIMIT 1", [id]);
  return rows.length > 0 ? map(rows[0]) : null;
}

async function selectBySlug<T>(table: string, slug: string, map: (r: Row) => T): Promise<T | null> {
  const p = getPool();
  const [rows] = await p.execute<Row[]>("SELECT * FROM `" + table + "` WHERE slug = ? LIMIT 1", [slug]);
  return rows.length > 0 ? map(rows[0]) : null;
}

async function hasSettingsRow(): Promise<boolean> {
  const p = getPool();
  const [rows] = await p.execute<Row[]>("SELECT id FROM settings WHERE id = 'office' LIMIT 1");
  return rows.length > 0;
}

// Each row carries an optional numeric order; rows without one keep
// their seed order after the ordered rows.
function sortByOrder<T extends { order?: number }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999));
}

// Live-verification fix (23 Nov 2026, same rule as the Firestore
// layer): the seed is the source of truth for the clean card photo,
// so merge it in whenever a loaded row omits it. A stored cardImg of
// urban-mosque.jpg is the Blue Mosque in Istanbul, the wrong place
// for Urban City, so it falls back to the seed card photo instead.
function mergeSeedProjects(rows: Project[]): Project[] {
  return rows.map((r) => {
    const seed = PROJECTS.find((p) => p.id === r.id);
    if (!seed) return r;
    const cardImg = r.cardImg === "urban-mosque.jpg" ? seed.cardImg : r.cardImg || seed.cardImg;
    return { ...seed, ...r, cardImg, img: r.img || seed.img, status: r.status || seed.status };
  });
}

// ---- Listings ----
export async function getListings(): Promise<Listing[]> {
  const rows = await selectAll("listings", mapListing);
  if (rows.length > 0) return rows;
  // No listings in MySQL yet. If the settings row exists the seed
  // was uploaded and the empty result is real, so do not resurrect
  // deleted listings from the seed. Otherwise show the seed list.
  if (await hasSettingsRow()) return [];
  return [...LISTINGS];
}

export async function getListingById(id: string): Promise<Listing | null> {
  const row = await selectById("listings", id, mapListing);
  const seed = LISTINGS.find((l) => l.id === id);
  if (row) return seed ? { ...seed, ...row } : row;
  return seed || null;
}

export async function resolveListing(idOrSlug: string): Promise<Listing | null> {
  const needle = normalizeSlug(idOrSlug);
  const seed = LISTINGS.find((l) => l.id === idOrSlug || (l.slug || "").trim().toLowerCase() === needle);
  let row = await selectById("listings", idOrSlug, mapListing);
  if (!row && needle) row = await selectBySlug("listings", needle, mapListing);
  if (row) return seed ? { ...seed, ...row } : row;
  return seed || null;
}

export async function resolveProject(idOrSlug: string): Promise<Project | null> {
  const needle = normalizeSlug(idOrSlug);
  const seed = PROJECTS.find((p) => p.id === idOrSlug || (p.slug || "").trim().toLowerCase() === needle);
  let row = await selectById("projects", idOrSlug, mapProject);
  if (!row && needle) row = await selectBySlug("projects", needle, mapProject);
  if (row) {
    const merged = mergeSeedProjects([row])[0];
    return seed ? { ...seed, ...merged } : merged;
  }
  return seed || null;
}

export async function resolveBlog(idOrSlug: string): Promise<Blog | null> {
  const needle = normalizeSlug(idOrSlug);
  const seed = BLOGS.find((b) => b.id === idOrSlug || (b.slug || "").trim().toLowerCase() === needle);
  let row = await selectById("blogs", idOrSlug, mapBlog);
  if (!row && needle) row = await selectBySlug("blogs", needle, mapBlog);
  if (row) return seed ? { ...seed, ...row } : row;
  return seed || null;
}

// True when MySQL already has seed data: the settings row exists or
// any table has rows. Used to hide the seed button once data is live.
export async function isMysqlSeeded(): Promise<boolean> {
  const p = getPool();
  const checks: Promise<boolean>[] = [
    hasSettingsRow(),
    ...(["listings", "projects", "blogs", "agencies", "services"] as const).map(async (t) => {
      const [rows] = await p.execute<Row[]>("SELECT id FROM `" + t + "` LIMIT 1");
      return rows.length > 0;
    }),
  ];
  const results = await Promise.all(checks);
  return results.some(Boolean);
}

// Only live, visible listings show on the public site.
export async function getPublicListings(): Promise<Listing[]> {
  const p = getPool();
  const [rows] = await p.execute<Row[]>(
    "SELECT * FROM listings WHERE liveStatus = 'live' AND visible = TRUE"
  );
  const live = rows.map(mapListing).filter((l) => l.visible !== false);
  if (live.length > 0) return live;
  if (await hasSettingsRow()) return [];
  return LISTINGS.filter((l) => l.liveStatus === "live" && l.visible !== false);
}

function listingRow(l: Listing): Record<string, unknown> {
  return {
    id: l.id,
    title: l.title,
    price: l.price,
    n: l.n,
    beds: l.beds,
    baths: l.baths,
    size: l.size,
    city: l.city,
    loc: l.loc,
    type: l.type,
    status: l.status,
    img: l.img,
    photos: jsonOrNull(l.photos),
    badge: l.badge,
    url: l.url,
    liveStatus: l.liveStatus,
    visible: l.visible ? 1 : 0,
    createdAt: l.createdAt,
    submittedBy: l.submittedBy,
    metaTitle: l.metaTitle,
    metaDescription: l.metaDescription,
    slug: l.slug,
  };
}

export async function saveListing(l: Listing): Promise<void> {
  await assertSlugFree("listings", l.id, l.slug);
  await upsert("listings", listingRow(l));
}

export async function deleteListing(id: string): Promise<void> {
  await deleteById("listings", id);
}

// ---- Projects, blogs, agencies, services ----
function projectRow(p: Project): Record<string, unknown> {
  return {
    id: p.id,
    name: p.name,
    loc: p.loc,
    city: p.city,
    page: p.page,
    img: p.img,
    note: p.note,
    cardImg: p.cardImg,
    status: p.status,
    details: p.details,
    order: p.order,
    metaTitle: p.metaTitle,
    metaDescription: p.metaDescription,
    slug: p.slug,
  };
}

export async function saveProject(p: Project): Promise<void> {
  await assertSlugFree("projects", p.id, p.slug);
  await upsert("projects", projectRow(p));
}

export async function deleteProject(id: string): Promise<void> {
  await deleteById("projects", id);
}

export async function getProjects(): Promise<Project[]> {
  const rows = await selectAll("projects", mapProject);
  if (rows.length > 0) return sortByOrder(mergeSeedProjects(rows));
  return sortByOrder(mergeSeedProjects([...PROJECTS]));
}

function blogRow(b: Blog): Record<string, unknown> {
  return {
    id: b.id,
    date: b.date,
    title: b.title,
    url: b.url,
    coverImg: b.coverImg,
    body: b.body,
    metaTitle: b.metaTitle,
    metaDescription: b.metaDescription,
    slug: b.slug,
  };
}

export async function saveBlog(b: Blog): Promise<void> {
  await assertSlugFree("blogs", b.id, b.slug);
  await upsert("blogs", blogRow(b));
}

export async function deleteBlog(id: string): Promise<void> {
  await deleteById("blogs", id);
}

export async function getBlogs(): Promise<Blog[]> {
  const rows = await selectAll("blogs", mapBlog);
  return rows.length > 0 ? rows : [...BLOGS];
}

function agencyRow(a: Agency): Record<string, unknown> {
  return {
    id: a.id,
    name: a.name,
    logo: a.logo,
    logoUrl: a.logoUrl,
    link: a.link,
    order: a.order,
  };
}

export async function saveAgency(a: Agency): Promise<void> {
  await upsert("agencies", agencyRow(a));
}

export async function deleteAgency(id: string): Promise<void> {
  await deleteById("agencies", id);
}

export async function getAgencies(): Promise<Agency[]> {
  const rows = await selectAll("agencies", mapAgency);
  return rows.length > 0 ? sortByOrder(rows) : sortByOrder([...AGENCIES]);
}

function serviceRow(s: Service): Record<string, unknown> {
  return {
    id: s.id,
    name: s.name,
    note: s.note,
    page: s.page,
    details: s.details,
    order: s.order,
  };
}

export async function saveService(s: Service): Promise<void> {
  await upsert("services", serviceRow(s));
}

export async function deleteService(id: string): Promise<void> {
  await deleteById("services", id);
}

export async function getServices(): Promise<Service[]> {
  const rows = await selectAll("services", mapService);
  return rows.length > 0 ? sortByOrder(rows) : sortByOrder([...SERVICES]);
}

// ---- Order ----
export async function saveOrder(
  kind: "projects" | "agencies" | "services",
  orderedIds: string[]
): Promise<void> {
  const p = getPool();
  for (let i = 0; i < orderedIds.length; i++) {
    await p.execute("UPDATE `" + kind + "` SET `order` = ? WHERE id = ?", [i, orderedIds[i]]);
  }
}

// ---- Staff access: office users ----
export async function getOfficeUsers(): Promise<OfficeUser[]> {
  const rows = await selectAll("users", mapOfficeUser);
  return rows;
}

export async function updateOfficeUserRole(id: string, role: OfficeUser["role"]): Promise<void> {
  const p = getPool();
  await p.execute("UPDATE users SET role = ? WHERE id = ?", [role, id]);
}

// ---- Enquiries ----
export async function getEnquiries(): Promise<Enquiry[]> {
  const rows = await selectAll("enquiries", mapEnquiry, "date DESC");
  return rows;
}

export async function addEnquiry(e: Omit<Enquiry, "id" | "date" | "stage"> & { stage?: Enquiry["stage"] }): Promise<Enquiry> {
  const full: Enquiry = {
    ...e,
    id: "enq-" + Date.now().toString(36),
    date: new Date().toISOString().slice(0, 10),
    stage: e.stage || "New",
  };
  const p = getPool();
  await p.execute(
    "INSERT INTO enquiries (id, name, phone, asked, how, stage, next, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [full.id, full.name, full.phone, full.asked, full.how, full.stage, full.next, full.date]
  );
  return full;
}

export async function updateEnquiryStage(id: string, stage: Enquiry["stage"], next: string): Promise<void> {
  const p = getPool();
  await p.execute("UPDATE enquiries SET stage = ?, next = ? WHERE id = ?", [stage, next, id]);
}

export async function deleteEnquiry(id: string): Promise<void> {
  await deleteById("enquiries", id);
}

// ---- Settings ----
export async function getSettings(): Promise<OfficeSettings> {
  const row = await selectById("settings", "office", mapSettings);
  return row || { ...SETTINGS };
}

function settingsRow(s: OfficeSettings): Record<string, unknown> {
  const row: Record<string, unknown> = { id: "office" };
  const scalar: (keyof OfficeSettings)[] = [
    "phone", "whatsapp", "email", "address", "ceo", "ceoPhoto", "heroTitle", "heroTagline",
    "aboutStory", "footerAbout", "footerCopyright", "homeMghTitle", "homeMghText",
    "societiesTitle", "societiesIntro", "aboutIntro", "aboutFilesImg", "aboutFilesNote",
    "contactIntro", "legalPrivacy", "legalTerms", "legalDisclaimer",
    "salesContactName", "salesContactRole", "salesContactPhone", "salesContactPhoto",
  ];
  for (const k of scalar) row[k] = s[k] === undefined ? null : s[k];
  for (const k of SETTINGS_JSON_COLUMNS) row[k] = jsonOrNull(s[k]);
  return row;
}

export async function saveSettings(s: OfficeSettings): Promise<void> {
  await upsert("settings", settingsRow(s));
}

// ---- Seed helpers ----
export function missingSeedListings(loaded: Listing[]): Listing[] {
  const have = new Set(loaded.map((l) => l.id));
  return LISTINGS.filter((l) => !have.has(l.id));
}

export async function restoreMissingSeedListings(missing: Listing[]): Promise<string> {
  if (missing.length === 0) return "No real listing is missing.";
  for (const l of missing) {
    const seed = LISTINGS.find((x) => x.id === l.id);
    if (seed) await upsert("listings", listingRow(seed));
  }
  return "Restored " + missing.length + " missing real listing" + (missing.length > 1 ? "s" : "") + ": " + missing.map((l) => l.title).join("; ");
}

// Re-insert any seed rows that are missing from MySQL, from the
// canonical seed constants. Rows already in the database are left
// alone, so an office edit is never overwritten by a re-seed.
export async function seedFirestore(): Promise<string> {
  const p = getPool();
  const insertMissing = async <T extends { id: string }>(
    table: string,
    seeds: T[],
    toRow: (v: T) => Record<string, unknown>
  ): Promise<void> => {
    const [rows] = await p.execute<Row[]>("SELECT id FROM `" + table + "`");
    const have = new Set(rows.map((r) => String(r.id)));
    for (const s of seeds) {
      if (!have.has(s.id)) await upsert(table, toRow(s));
    }
  };
  await insertMissing("listings", LISTINGS, listingRow);
  await insertMissing("projects", PROJECTS, projectRow);
  await insertMissing("blogs", BLOGS, blogRow);
  await insertMissing("agencies", AGENCIES, agencyRow);
  await insertMissing("services", SERVICES, serviceRow);
  if (!(await hasSettingsRow())) {
    await upsert("settings", settingsRow(SETTINGS));
  }
  return "Starting data added.";
}
