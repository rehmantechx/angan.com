// Project detail page, server component (SEO 27 Nov 2026): the
// interactive body lives in ProjectDetail.tsx, so this page can
// carry generateMetadata. The Meta Title and Meta Description saved
// in /admin win when they are set; otherwise the page uses the
// project name and short note. A saved URL slug resolves here too,
// and the old id address keeps working.
import type { Metadata } from "next";
import { cache } from "react";
import { resolveProject } from "../../../lib/db";
import { ProjectDetail } from "./ProjectDetail";

// CACHING 7 Dec 2026 (user order: site must be live and fast, full
// autonomy): this public page is cached for 60 seconds (ISR), so the
// free Firebase plan is not read on every visit. An office change can
// take up to 60 seconds to show here. The root layout is force-dynamic,
// so this page opts back into static with force-static.
export const dynamic = "force-static";
export const revalidate = 60;

// SPEED 30 Nov 2026: this page resolved the same project twice per
// request, once for the head (generateMetadata) and once for the
// body, and each resolve is a Firestore document read. React cache()
// answers the second call from the first call's promise, inside one
// request only, so a project page now costs one Firestore read
// instead of two. Nothing is kept between requests, so an office
// edit still shows on the very next load, exactly as before.
const getProject = cache((id: string) => resolveProject(id));

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const p = await getProject(params.id).catch(() => null);
  if (!p) {
    return { title: "Project not found | Anngan" };
  }
  const title = (p.metaTitle || "").trim() || p.name + ", " + p.loc + " | Anngan";
  const description =
    (p.metaDescription || "").trim() ||
    p.note ||
    p.name + ", " + p.loc + ", " + p.city + ". Call Anngan on +92 3008523399.";
  return { title, description };
}

export default async function ProjectPage({ params }: { params: { id: string } }) {
  // First-paint fix 30 Nov 2026: resolve the project here on the
  // server and hand it to the body as its starting data, so first
  // paint already has the live card photo and live fields instead of
  // the seed row (which has no cardImg) flashing "Photo coming soon"
  // until the client-side lookup lands. When the resolve fails or
  // finds nothing, the body falls back to the seed plus its own
  // client-side lookup, exactly as before.
  const p = await getProject(params.id).catch(() => null);
  return <ProjectDetail id={params.id} initialProject={p ?? undefined} />;
}
