import type { Metadata } from "next";
import { Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import { SiteChrome } from "../components/SiteChrome";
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
// into the HTML and flash again after every admin change, so the
// routes are explicitly dynamic: no static HTML, no caching, no
// revalidate. The user has not approved any page caching.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Anngan | Homes, Plots and Projects in Pakistan",
  description: "Real homes, projects and files in Lahore, Karachi, Rawalpindi, Multan and Islamabad. Office: Paragon City, Lahore. Call +92 304 1111 698.",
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
  // to the seed, so the page always renders. No page caching, no
  // revalidate: every request reads the live doc. This makes the
  // routes dynamic (first paint is resolved per request).
  const settings = await getSettings().catch(() => SETTINGS);
  const content = siteContentFromSettings(settings);
  return (
    <html lang="en" className={urduFont.variable}>
      <body className="flex min-h-screen flex-col">
        <Providers>
          <SiteChrome initialSettings={settings} initialContent={content}>{children}</SiteChrome>
        </Providers>
      </body>
    </html>
  );
}
