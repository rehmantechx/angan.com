// Robots rules, added 25 Dec 2026 on the owner's order after a
// live check found anngan.com/robots.txt answering 404. Public
// pages are open to every crawler. Admin, the hidden office login,
// sign-in and API routes stay out of search indexes. The sitemap
// line tells Google where the full page list lives.
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/office-login", "/signin", "/api/"],
    },
    sitemap: "https://anngan.com/sitemap.xml",
  };
}
