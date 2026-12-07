import type { Metadata } from "next";
import { BlogArticle } from "../../../components/BlogArticle";
import { resolveBlog } from "../../../lib/db";

// Internal article page for the 23 historic 2022-2023 articles and
// for office posts added in /admin. The seed data carries only title,
// date and the old WordPress URL, no article body, so no body text is
// invented here for historic articles. Office posts carry their own
// cover photo and short body, rendered by BlogArticle.
//
// SEO 27 Nov 2026: the page carries generateMetadata, so a Meta Title,
// Meta Description or URL slug saved in /admin shows in the page head.
// A saved URL slug resolves here too, and the old id address keeps
// working.
// CACHING 7 Dec 2026 (user order: site must be live and fast, full
// autonomy): this public page is cached for 60 seconds (ISR) instead of
// rendering on every request, so the free Firebase plan is not read on
// every visit. An admin SEO change can take up to 60 seconds to show
// here. The root layout is force-dynamic, so this page opts back into
// static with force-static.
export const dynamic = "force-static";
export const revalidate = 60;

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const b = await resolveBlog(params.id).catch(() => null);
  if (!b) {
    return { title: "Article not found | Anngan" };
  }
  const title = (b.metaTitle || "").trim() || b.title + " | Anngan";
  const description =
    (b.metaDescription || "").trim() ||
    (b.body || "").trim().slice(0, 150) ||
    b.title + ", " + b.date + ". Anngan real estate blog.";
  return { title, description };
}

export default function BlogPage({ params }: { params: { id: string } }) {
  return <BlogArticle id={params.id} />;
}
