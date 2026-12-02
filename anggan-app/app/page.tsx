// Home page, server component (first paint 2 Dec 2026): the
// interactive home lives in components/HomeClient.tsx. This page
// resolves the live data on the server (site content, projects,
// listings count, agencies) and passes it as the client's initial
// content, so the first paint already shows the live saved hero,
// project cards, counts and agency marquee instead of the seed
// defaults that used to flash for about 2 seconds until the client
// fetch returned. The client refresh still runs after for freshness.
// If a read fails, the getters fall back to the seed, so the page
// always renders. No page caching, no revalidate.
import { getProjects, getListings, getAgencies } from "../lib/db";
import { getSiteContent, DEFAULT_SITE_CONTENT } from "../lib/siteContent";
import { PROJECTS, LISTINGS, AGENCIES } from "../lib/seed";
import { HomeClient } from "../components/HomeClient";

export default async function HomePage() {
  const [content, projects, listings, agencies] = await Promise.all([
    getSiteContent().catch(() => DEFAULT_SITE_CONTENT),
    getProjects().catch(() => PROJECTS),
    getListings().catch(() => LISTINGS),
    getAgencies().catch(() => AGENCIES),
  ]);
  const liveCount = listings.filter((l) => l.liveStatus === "live" && l.visible !== false).length;
  return (
    <HomeClient
      initialContent={content}
      initialProjects={projects}
      initialAgencies={agencies}
      initialCounts={{ projects: projects.length, listings: liveCount, agencies: agencies.length }}
    />
  );
}
