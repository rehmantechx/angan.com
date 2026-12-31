// Gallery page, restructured 31 Dec 2026 (owner order): explicit
// media kinds Photo, Plan, Map, Document and Video across the
// categories MGH, DHA, Kashmir Modern City, Pak China and
// Al Ghani. Al Ghani payment and master plans sit under Plans,
// never Photos. Empty categories show an honest media coming soon
// note. Inventory and credits live in lib/galleryMedia.ts. Same
// gallery URL and nav as before.
import { GalleryExplorer } from "../../components/GalleryExplorer";

// CACHING 7 Dec 2026 (user order: site must be live and fast, full
// autonomy): this public page is cached for 60 seconds (ISR). It reads
// only seed data (no Firestore), so caching it costs nothing and it
// answers instantly. The root layout is force-dynamic, so this page
// opts back into static with force-static.
export const dynamic = "force-static";
export const revalidate = 60;

export const metadata = {
  title: "Gallery | Anngan",
  description:
    "Photos, plans, maps, documents and videos for MGH Pakistan, DHA, Kashmir Modern City, Pak China and Al Ghani Garden Phase 7.",
};

export default function GalleryPage() {
  return (
    <div>
      <p className="text-sm text-gray-600">Home &rsaquo; Gallery</p>
      <h1 className="text-3xl font-bold text-navy mt-1">Gallery</h1>
      <p className="text-gray-600 mt-1">
        Real media, sorted by project and kind. Tap any photo, plan, map or document to zoom.
      </p>
      <GalleryExplorer />
    </div>
  );
}
