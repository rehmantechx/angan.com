// Shared data layer used by BOTH the public site and the dashboard.
// One source of truth, no second copy. This file is the router: it
// keeps exactly the exports the pages use, and sends each call to
// the backend that is actually configured.
//
// - Demo mode is checked FIRST in every function: reads return seed
//   data, writes throw "Practice view only. Changes are not saved."
// - On the server, when MYSQL_* is set, calls go to lib/db.mysql.ts
//   (loaded with a dynamic import, so the browser bundle never sees
//   mysql2). Otherwise they go to lib/db.firebase.ts, exactly as
//   before, so the live site keeps working on Firestore.
// - In the browser, calls go to the matching /api route. When the
//   route answers 503 (MySQL not configured), or the network fails
//   or times out, the call falls back to lib/db.firebase.ts, the
//   same offline behavior the site always had. Any other error
//   (400, 401, 403, 404, 409) is the real answer and is reported,
//   never hidden by a fallback.
import { isFirebaseConfigured } from "./firebase";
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

export type { OfficeUser } from "./db.firebase";
import type { OfficeUser } from "./db.firebase";

export const firebaseOn = () => isFirebaseConfigured();

// True on the server when the MySQL connection is configured. The
// host defaults to localhost; user and database must be set. In the
// browser this is always false: the browser never sees these
// variables and must go through the /api routes.
export function mysqlOn(): boolean {
  if (typeof window !== "undefined") return false;
  return Boolean((process.env.MYSQL_DATABASE || "").trim() && (process.env.MYSQL_USER || "").trim());
}

// Set in the browser once an /api call has answered (any HTTP
// answer, not just success), so the dashboard knows a real backend
// is behind the routes even when Firebase is not configured.
let apiBackendOn = false;

// True when any real backend is behind the site: Firebase, MySQL,
// or the /api routes answering in the browser. The dashboard uses
// this where it used to use firebaseOn() to mean "connected to the
// real backend", so the "saved in this browser only" message shows
// only when neither backend is on.
export function backendOn(): boolean {
  return firebaseOn() || mysqlOn() || apiBackendOn;
}

// Demo mode: read-only, View only, seed data only, no backend at all.
// Set by the dashboard when the signed-in user is a demo user. Reads
// return the pure seed data (no local test edits), writes throw.
let demoMode = false;
export function setDemoMode(v: boolean) {
  demoMode = v;
}
export function isDemoMode() {
  return demoMode;
}

const DEMO_ERROR = "Practice view only. Changes are not saved.";

function seedOfficeUsers(): OfficeUser[] {
  return [
    { id: "ceo@anngan.com", email: "ceo@anngan.com", name: "Office owner (CEO)", role: "Full access" },
    { id: "seo@anngan.com", email: "seo@anngan.com", name: "Office (SEO)", role: "Full access" },
  ];
}

const LOCAL_KEY = "anngan-local-v1";

// MySQL rejects undefined values outright, so one empty optional
// field used to fail a whole save on the live site. cleanForFirestore
// strips undefined (deep, including nested objects and arrays)
// before every write, so no write can ever carry undefined again.
// Kept here with the same name and behavior: the dashboard and the
// Firebase layer both rely on it.
export function cleanForFirestore<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.filter((v) => v !== undefined).map((v) => cleanForFirestore(v)) as T;
  }
  if (value instanceof Date) return value;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      out[k] = cleanForFirestore(v);
    }
    return out as T;
  }
  return value;
}

export function resetLocalData() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(LOCAL_KEY);
  window.dispatchEvent(new Event("anngan-data"));
}

// SEO FIELDS 27 Nov 2026: optional Meta Title, Meta Description and
// URL Slug on listings, projects and blogs, set in /admin. A slug is
// only letters, numbers and single hyphens, lower case, at most 80
// characters. An empty slug means no slug, the id address keeps
// working.
export function normalizeSlug(v: string): string {
  return (v || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

// ---- Backend routing ----
type MysqlModule = typeof import("./db.mysql");
type FirebaseModule = typeof import("./db.firebase");

let mysqlModule: Promise<MysqlModule> | null = null;
let firebaseModule: Promise<FirebaseModule> | null = null;

function fb(): Promise<FirebaseModule> {
  if (!firebaseModule) firebaseModule = import("./db.firebase");
  return firebaseModule;
}

// Server only: the configured backend module. MySQL wins when its
// environment is set, otherwise Firebase, exactly as before.
async function serverDb(): Promise<MysqlModule | FirebaseModule> {
  if (mysqlOn()) {
    if (!mysqlModule) mysqlModule = import("./db.mysql");
    return mysqlModule;
  }
  return fb();
}

// Thrown when a browser API call must fall back to the Firebase
// layer: the route answered 503, the network failed, or the call
// timed out.
class FallbackNeeded extends Error {}

const READ_TIMEOUT_MS = 8000;
const WRITE_TIMEOUT_MS = 15000;
const JSON_HEADERS = { "Content-Type": "application/json" };

function isNotFound(e: unknown): boolean {
  return (e as { status?: number }).status === 404;
}

// Browser only: one call to an /api route. A 503 means the database
// is not configured on this server. A network failure or a timeout
// means the route could not be reached at all. Both raise
// FallbackNeeded, so the caller falls back to the Firebase layer.
// Any other HTTP answer sets apiBackendOn (the routes are alive)
// and either returns the JSON or throws the plain error message.
async function api<T>(path: string, init?: RequestInit, timeoutMs = READ_TIMEOUT_MS): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(path, { ...init, signal: ctrl.signal });
    if (res.status === 503) throw new FallbackNeeded("Database not configured");
    apiBackendOn = true;
    if (!res.ok) {
      let msg = "Request failed.";
      try {
        const j = (await res.json()) as { error?: unknown };
        if (j && typeof j.error === "string" && j.error) msg = j.error;
      } catch {
        // Keep the plain message.
      }
      const err = new Error(msg) as Error & { status?: number };
      err.status = res.status;
      throw err;
    }
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  } catch (e) {
    if (e instanceof FallbackNeeded) throw e;
    if (e instanceof Error && (e.name === "AbortError" || e.name === "TypeError")) {
      throw new FallbackNeeded("API route could not be reached");
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

// Browser only: run an API call, and fall back to the Firebase layer
// when the route is not serving MySQL (503, network error, timeout).
// Any other error is the real answer and is rethrown.
async function apiOrFallback<T>(call: () => Promise<T>, fallback: () => Promise<T>): Promise<T> {
  try {
    return await call();
  } catch (e) {
    if (e instanceof FallbackNeeded) return fallback();
    throw e;
  }
}

// ---- Listings ----
export async function getListings(): Promise<Listing[]> {
  if (demoMode) return [...LISTINGS];
  if (typeof window === "undefined") return (await serverDb()).getListings();
  return apiOrFallback(
    () => api<Listing[]>("/api/listings?status=all"),
    () => fb().then((m) => m.getListings())
  );
}

export async function getListingById(id: string): Promise<Listing | null> {
  if (demoMode) return LISTINGS.find((l) => l.id === id) || null;
  if (typeof window === "undefined") return (await serverDb()).getListingById(id);
  try {
    return await api<Listing>("/api/listings/" + encodeURIComponent(id));
  } catch (e) {
    if (e instanceof FallbackNeeded) return (await fb()).getListingById(id);
    if (isNotFound(e)) return null;
    throw e;
  }
}

export async function resolveListing(idOrSlug: string): Promise<Listing | null> {
  if (demoMode) {
    const needle = normalizeSlug(idOrSlug);
    return (
      LISTINGS.find((l) => l.id === idOrSlug || (l.slug || "").trim().toLowerCase() === needle) || null
    );
  }
  if (typeof window === "undefined") return (await serverDb()).resolveListing(idOrSlug);
  try {
    return await api<Listing>("/api/listings/" + encodeURIComponent(idOrSlug));
  } catch (e) {
    if (e instanceof FallbackNeeded) return (await fb()).resolveListing(idOrSlug);
    if (isNotFound(e)) return null;
    throw e;
  }
}

export async function resolveProject(idOrSlug: string): Promise<Project | null> {
  if (demoMode) {
    const needle = normalizeSlug(idOrSlug);
    return (
      PROJECTS.find((p) => p.id === idOrSlug || (p.slug || "").trim().toLowerCase() === needle) || null
    );
  }
  if (typeof window === "undefined") return (await serverDb()).resolveProject(idOrSlug);
  try {
    return await api<Project>("/api/projects/" + encodeURIComponent(idOrSlug));
  } catch (e) {
    if (e instanceof FallbackNeeded) return (await fb()).resolveProject(idOrSlug);
    if (isNotFound(e)) return null;
    throw e;
  }
}

export async function resolveBlog(idOrSlug: string): Promise<Blog | null> {
  if (demoMode) {
    const needle = normalizeSlug(idOrSlug);
    return BLOGS.find((b) => b.id === idOrSlug || (b.slug || "").trim().toLowerCase() === needle) || null;
  }
  if (typeof window === "undefined") return (await serverDb()).resolveBlog(idOrSlug);
  try {
    return await api<Blog>("/api/blogs/" + encodeURIComponent(idOrSlug));
  } catch (e) {
    if (e instanceof FallbackNeeded) return (await fb()).resolveBlog(idOrSlug);
    if (isNotFound(e)) return null;
    throw e;
  }
}

export async function isFirestoreSeeded(): Promise<boolean> {
  if (demoMode) return false;
  if (typeof window === "undefined") {
    if (mysqlOn()) {
      if (!mysqlModule) mysqlModule = import("./db.mysql");
      return (await mysqlModule).isMysqlSeeded();
    }
    return (await fb()).isFirestoreSeeded();
  }
  return apiOrFallback(
    () => api<{ seeded: boolean }>("/api/seed-status").then((r) => r.seeded),
    () => fb().then((m) => m.isFirestoreSeeded())
  );
}

// Only live, visible listings show on the public site.
export async function getPublicListings(): Promise<Listing[]> {
  if (demoMode) return LISTINGS.filter((l) => l.liveStatus === "live" && l.visible !== false);
  if (typeof window === "undefined") return (await serverDb()).getPublicListings();
  return apiOrFallback(
    () => api<Listing[]>("/api/listings?status=live"),
    () => fb().then((m) => m.getPublicListings())
  );
}

export async function saveListing(l: Listing): Promise<void> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).saveListing(l);
  const fallback = () => fb().then((m) => m.saveListing(l));
  // A public create POSTs, an office edit PUTs, and the id alone
  // cannot tell them apart, so ask the API: a 404 means new.
  let exists = false;
  try {
    await api<unknown>("/api/listings/" + encodeURIComponent(l.id));
    exists = true;
  } catch (e) {
    if (e instanceof FallbackNeeded) return fallback();
    if (!isNotFound(e)) throw e;
  }
  const body = JSON.stringify(l);
  if (exists) {
    return apiOrFallback(
      () =>
        api<void>("/api/listings/" + encodeURIComponent(l.id), {
          method: "PUT",
          headers: JSON_HEADERS,
          body,
        }, WRITE_TIMEOUT_MS),
      fallback
    );
  }
  return apiOrFallback(
    () =>
      api<void>("/api/listings", {
        method: "POST",
        headers: JSON_HEADERS,
        body,
      }, WRITE_TIMEOUT_MS),
    fallback
  );
}

export async function deleteListing(id: string): Promise<void> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).deleteListing(id);
  return apiOrFallback(
    () =>
      api<void>("/api/listings/" + encodeURIComponent(id), { method: "DELETE" }, WRITE_TIMEOUT_MS),
    () => fb().then((m) => m.deleteListing(id))
  );
}

// ---- Projects, blogs, agencies, services ----
export async function saveProject(p: Project): Promise<void> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).saveProject(p);
  return saveByPutThenPost(
    "/api/projects/" + encodeURIComponent(p.id),
    "/api/projects",
    p,
    () => fb().then((m) => m.saveProject(p))
  );
}

export async function deleteProject(id: string): Promise<void> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).deleteProject(id);
  return apiOrFallback(
    () =>
      api<void>("/api/projects/" + encodeURIComponent(id), { method: "DELETE" }, WRITE_TIMEOUT_MS),
    () => fb().then((m) => m.deleteProject(id))
  );
}

// Office-only writes in the browser: try PUT (edit) first, and POST
// (create) when the route answers 404. A 401 or 403 means the office
// session is missing or View only, and is reported, never retried
// as a create.
async function saveByPutThenPost<T extends { id: string }>(
  putPath: string,
  postPath: string,
  body: T,
  fallback: () => Promise<void>
): Promise<void> {
  const payload = JSON.stringify(body);
  try {
    await api<void>(putPath, { method: "PUT", headers: JSON_HEADERS, body: payload }, WRITE_TIMEOUT_MS);
    return;
  } catch (e) {
    if (e instanceof FallbackNeeded) return fallback();
    if (!isNotFound(e)) throw e;
  }
  return apiOrFallback(
    () =>
      api<void>(postPath, { method: "POST", headers: JSON_HEADERS, body: payload }, WRITE_TIMEOUT_MS),
    fallback
  );
}

export async function getProjects(): Promise<Project[]> {
  if (demoMode) return [...PROJECTS];
  if (typeof window === "undefined") return (await serverDb()).getProjects();
  return apiOrFallback(
    () => api<Project[]>("/api/projects"),
    () => fb().then((m) => m.getProjects())
  );
}

export async function getBlogs(): Promise<Blog[]> {
  if (demoMode) return [...BLOGS];
  if (typeof window === "undefined") return (await serverDb()).getBlogs();
  return apiOrFallback(
    () => api<Blog[]>("/api/blogs"),
    () => fb().then((m) => m.getBlogs())
  );
}

export async function getAgencies(): Promise<Agency[]> {
  if (demoMode) return [...AGENCIES];
  if (typeof window === "undefined") return (await serverDb()).getAgencies();
  return apiOrFallback(
    () => api<Agency[]>("/api/agencies"),
    () => fb().then((m) => m.getAgencies())
  );
}

export async function getServices(): Promise<Service[]> {
  if (demoMode) return [...SERVICES];
  if (typeof window === "undefined") return (await serverDb()).getServices();
  return apiOrFallback(
    () => api<Service[]>("/api/services"),
    () => fb().then((m) => m.getServices())
  );
}

export async function saveService(s: Service): Promise<void> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).saveService(s);
  return saveByPutThenPost(
    "/api/services/" + encodeURIComponent(s.id),
    "/api/services",
    s,
    () => fb().then((m) => m.saveService(s))
  );
}

export async function saveBlog(b: Blog): Promise<void> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).saveBlog(b);
  return saveByPutThenPost(
    "/api/blogs/" + encodeURIComponent(b.id),
    "/api/blogs",
    b,
    () => fb().then((m) => m.saveBlog(b))
  );
}

export async function deleteBlog(id: string): Promise<void> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).deleteBlog(id);
  return apiOrFallback(
    () => api<void>("/api/blogs/" + encodeURIComponent(id), { method: "DELETE" }, WRITE_TIMEOUT_MS),
    () => fb().then((m) => m.deleteBlog(id))
  );
}

export async function deleteService(id: string): Promise<void> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).deleteService(id);
  return apiOrFallback(
    () =>
      api<void>("/api/services/" + encodeURIComponent(id), { method: "DELETE" }, WRITE_TIMEOUT_MS),
    () => fb().then((m) => m.deleteService(id))
  );
}

// ---- Order ----
export async function saveOrder(
  kind: "projects" | "agencies" | "services",
  orderedIds: string[]
): Promise<void> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).saveOrder(kind, orderedIds);
  return apiOrFallback(
    () =>
      api<void>("/api/order", {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify({ kind, orderedIds }),
      }, WRITE_TIMEOUT_MS),
    () => fb().then((m) => m.saveOrder(kind, orderedIds))
  );
}

// ---- Staff access ----
export async function getOfficeUsers(): Promise<OfficeUser[]> {
  if (demoMode) return seedOfficeUsers();
  if (typeof window === "undefined") return (await serverDb()).getOfficeUsers();
  return apiOrFallback(
    () => api<OfficeUser[]>("/api/users"),
    () => fb().then((m) => m.getOfficeUsers())
  );
}

export async function updateOfficeUserRole(id: string, role: OfficeUser["role"]): Promise<void> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).updateOfficeUserRole(id, role);
  return apiOrFallback(
    () =>
      api<void>("/api/users/" + encodeURIComponent(id), {
        method: "PATCH",
        headers: JSON_HEADERS,
        body: JSON.stringify({ role }),
      }, WRITE_TIMEOUT_MS),
    () => fb().then((m) => m.updateOfficeUserRole(id, role))
  );
}

// ---- Agencies ----
export async function saveAgency(a: Agency): Promise<void> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).saveAgency(a);
  return saveByPutThenPost(
    "/api/agencies/" + encodeURIComponent(a.id),
    "/api/agencies",
    a,
    () => fb().then((m) => m.saveAgency(a))
  );
}

export async function deleteAgency(id: string): Promise<void> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).deleteAgency(id);
  return apiOrFallback(
    () =>
      api<void>("/api/agencies/" + encodeURIComponent(id), { method: "DELETE" }, WRITE_TIMEOUT_MS),
    () => fb().then((m) => m.deleteAgency(id))
  );
}

// FIX-01: which of the 12 real seed listings are missing from the
// loaded list, by id. The admin page shows this, so a missing listing
// is named instead of silently showing 11 of 12.
export function missingSeedListings(loaded: Listing[]): Listing[] {
  const have = new Set(loaded.map((l) => l.id));
  return LISTINGS.filter((l) => !have.has(l.id));
}

// FIX-01: restore only the missing seed listings, by id, no duplicates.
export async function restoreMissingSeedListings(missing: Listing[]): Promise<string> {
  if (missing.length === 0) return "No real listing is missing.";
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).restoreMissingSeedListings(missing);
  return apiOrFallback(
    () =>
      api<{ message: string }>("/api/listings/restore", {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify({ ids: missing.map((l) => l.id) }),
      }, WRITE_TIMEOUT_MS).then((r) => r.message),
    () => fb().then((m) => m.restoreMissingSeedListings(missing))
  );
}

// ---- Enquiries ----
export async function getEnquiries(): Promise<Enquiry[]> {
  if (demoMode) return [];
  if (typeof window === "undefined") return (await serverDb()).getEnquiries();
  return apiOrFallback(
    () => api<Enquiry[]>("/api/enquiries"),
    () => fb().then((m) => m.getEnquiries())
  );
}

export async function addEnquiry(e: Omit<Enquiry, "id" | "date" | "stage"> & { stage?: Enquiry["stage"] }): Promise<Enquiry> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).addEnquiry(e);
  // The API validates exactly the 7 fields the form writes, so the
  // wrapper fills in date and stage here, the same values the
  // Firestore layer generates.
  const body = {
    ...e,
    date: new Date().toISOString().slice(0, 10),
    stage: e.stage || "New",
  };
  return apiOrFallback(
    () =>
      api<Enquiry>("/api/enquiries", {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify(body),
      }, WRITE_TIMEOUT_MS),
    () => fb().then((m) => m.addEnquiry(e))
  );
}

export async function updateEnquiryStage(id: string, stage: Enquiry["stage"], next: string): Promise<void> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).updateEnquiryStage(id, stage, next);
  return apiOrFallback(
    () =>
      api<void>("/api/enquiries/" + encodeURIComponent(id), {
        method: "PATCH",
        headers: JSON_HEADERS,
        body: JSON.stringify({ stage, next }),
      }, WRITE_TIMEOUT_MS),
    () => fb().then((m) => m.updateEnquiryStage(id, stage, next))
  );
}

export async function deleteEnquiry(id: string): Promise<void> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).deleteEnquiry(id);
  return apiOrFallback(
    () =>
      api<void>("/api/enquiries/" + encodeURIComponent(id), { method: "DELETE" }, WRITE_TIMEOUT_MS),
    () => fb().then((m) => m.deleteEnquiry(id))
  );
}

// ---- Settings ----
export async function getSettings(): Promise<OfficeSettings> {
  if (demoMode) return { ...SETTINGS };
  if (typeof window === "undefined") return (await serverDb()).getSettings();
  return apiOrFallback(
    () => api<OfficeSettings>("/api/settings"),
    () => fb().then((m) => m.getSettings())
  );
}

export async function saveSettings(s: OfficeSettings): Promise<void> {
  if (demoMode) throw new Error(DEMO_ERROR);
  if (typeof window === "undefined") return (await serverDb()).saveSettings(s);
  return apiOrFallback(
    () =>
      api<void>("/api/settings", {
        method: "PUT",
        headers: JSON_HEADERS,
        body: JSON.stringify(s),
      }, WRITE_TIMEOUT_MS),
    () => fb().then((m) => m.saveSettings(s))
  );
}

// ---- Seed upload helper (used once from the dashboard when a backend is connected) ----
export async function seedFirestore(): Promise<string> {
  if (demoMode) return DEMO_ERROR;
  if (typeof window === "undefined") return (await serverDb()).seedFirestore();
  return apiOrFallback(
    () =>
      api<{ message: string }>("/api/seed", {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify({}),
      }, WRITE_TIMEOUT_MS).then((r) => r.message),
    () => fb().then((m) => m.seedFirestore())
  );
}
