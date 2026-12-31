// Sitemap, added 25 Dec 2026 on the owner's order after a live
// check found anngan.com/sitemap.xml answering 404. Lists every
// public page Google should index: static pages, city gateway,
// society guides, and live projects, listings, blogs and services
// read from the same data layer the site itself uses, so new office
// content appears here without a code change. Admin, office login,
// sign-in and API routes are never listed. If the database read
// fails, the static pages still serve, the sitemap never errors.
import type { MetadataRoute } from "next";
import { getBlogs, getProjects, getPublicListings, getServices } from "../lib/db";
import { DEFAULT_SOCIETIES } from "../lib/seed";
import { GATEWAY_CITIES } from "../lib/cityGateway";
import { DHA_AUTHORITIES } from "../lib/dha";

export const revalidate = 3600;

const BASE = "https://anngan.com";

function validDate(value: string | undefined): Date | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: BASE + "/", changeFrequency: "daily", priority: 1 },
    { url: BASE + "/projects", changeFrequency: "daily", priority: 0.9 },
    { url: BASE + "/properties", changeFrequency: "daily", priority: 0.9 },
    { url: BASE + "/societies", changeFrequency: "weekly", priority: 0.9 },
    { url: BASE + "/dha", changeFrequency: "weekly", priority: 0.9 },
    { url: BASE + "/about", changeFrequency: "monthly", priority: 0.7 },
    { url: BASE + "/gallery", changeFrequency: "weekly", priority: 0.7 },
    { url: BASE + "/blogs", changeFrequency: "weekly", priority: 0.7 },
    { url: BASE + "/services", changeFrequency: "monthly", priority: 0.7 },
    { url: BASE + "/companies", changeFrequency: "monthly", priority: 0.6 },
    { url: BASE + "/contact", changeFrequency: "monthly", priority: 0.6 },
    { url: BASE + "/tools", changeFrequency: "monthly", priority: 0.6 },
    { url: BASE + "/create-listing", changeFrequency: "monthly", priority: 0.6 },
    { url: BASE + "/privacy", changeFrequency: "yearly", priority: 0.3 },
    { url: BASE + "/terms", changeFrequency: "yearly", priority: 0.3 },
    { url: BASE + "/disclaimer", changeFrequency: "yearly", priority: 0.3 },
  ];

  for (const city of GATEWAY_CITIES) {
    entries.push({
      url: BASE + "/societies/city/" + city.slug,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }
  for (const society of DEFAULT_SOCIETIES) {
    entries.push({
      url: BASE + society.href,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }
  for (const authority of DHA_AUTHORITIES) {
    entries.push({
      url: BASE + "/dha/" + authority.slug,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  try {
    const projects = await getProjects();
    for (const p of projects) {
      entries.push({
        url: BASE + "/projects/" + p.id,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } catch {
    // Static entries still serve.
  }

  try {
    const listings = await getPublicListings();
    for (const l of listings) {
      if (l.visible === false) continue;
      entries.push({
        url: BASE + "/properties/" + l.id,
        lastModified: validDate(l.createdAt),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } catch {
    // Static entries still serve.
  }

  try {
    const blogs = await getBlogs();
    for (const b of blogs) {
      entries.push({
        url: BASE + "/blogs/" + b.id,
        lastModified: validDate(b.date),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  } catch {
    // Static entries still serve.
  }

  try {
    const services = await getServices();
    for (const s of services) {
      entries.push({
        url: BASE + "/services/" + s.id,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  } catch {
    // Static entries still serve.
  }

  return entries;
}
