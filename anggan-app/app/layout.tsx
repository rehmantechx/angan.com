import type { Metadata } from "next";
import { Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "../components/SiteChrome";
import Chatbot from "../components/Chatbot";
import { Providers } from "../components/Providers";
import { getSettings } from "../lib/db";
import { siteContentFromSettings } from "../lib/siteContent";
import { SETTINGS } from "../lib/seed";

// Urdu tagline font, self-hosted by Next.js (downloaded at build time,
// no Google Fonts request at runtime). Nastaliq is the premium Urdu
// script style, as on the original Anngan logo tagline.
const urduFont = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-urdu" });

// FIRST PAINT 2 Dec 2026: every request resolves the live settings
// doc (see RootLayout below). An async layout alone still
// prerenders at build time, which would bake the build-time values
// into the HTML and flash again after every admin change.
// CACHING 7 Dec 2026 (user order: site must be live and fast, full
// autonomy): the layout is no longer force-dynamic. The public server
// pages opt into static with force-static and revalidate 60, so they
// are cached for 60 seconds and Firestore is not read on every visit.
// An office change can take up to 60 seconds to show on a public
// page. The admin and office pages and the client-component public
// pages read their data live from the browser (useEffect / Firebase
// client SDK), so their data is always live even though the HTML shell
// is prerendered. Only the public server pages are cached at 60s.
// NOTE: route segment config (dynamic, revalidate) is ignored on
// "use client" pages. Adding force-dynamic to /admin was tested and
// the page stayed Static, so do not try it again. A client page's
// shell is prerendered, its data is not.

export const metadata: Metadata = {
  title: "Anngan | Homes, Plots and Projects in Pakistan",
  description: "Real homes, projects and files in Lahore, Karachi, Rawalpindi, Multan and Islamabad. Office: 98D, Commercial Broadway, DHA Phase 8, Lahore. Call +92 3008523399.",
  icons: {
    icon: "/icon.png",
    shortcut: "/favicon.ico",
    apple: "/icon.png",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // FIRST PAINT 2 Dec 2026: the header and footer used to render seed
  // defaults first, then swap to the live settings about 2 seconds
  // later when the client fetch returned, so every admin change
  // flashed the old value on every page load. Resolve the live
  // settings doc on the server and pass it as the header and footer
  // initial content, so the first paint already shows the live saved
  // values. The client refresh in useLiveSite still runs after for
  // freshness. If the read fails or times out, getSettings falls back
  // to the seed, so the page always renders. On dynamic routes every
  // request reads the live doc. On the public server pages cached for
  // 60 seconds (ISR), this read happens at most once a minute per page.
  const settings = await getSettings().catch(() => SETTINGS);
  const content = siteContentFromSettings(settings);
  return (
    <html lang="en" className={urduFont.variable}>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <SiteChrome initialSettings={settings} initialContent={content}>{children}</SiteChrome>
          <Chatbot />
        </Providers>
      </body>
    </html>
  );
}
