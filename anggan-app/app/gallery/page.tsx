// Gallery page, rebuilt 4 Dec 2026 (user order: the gallery layout
// was bad). A dedicated photo gallery, not the project detail layout.
// Photos only. Plain photos go in one uniform 16/10 grid. The Al
// Ghani marketing banner is a wide image, so it gets a full-width
// row at its natural ratio, so nothing is letterboxed and no grid
// cell is left empty. Maps are not photos, so they are not shown
// here; the MGH map and the Al Ghani map still show on their project
// pages. The Zamindar File letter is a document, not a photo, so it
// is not shown here; it still lives on the MGH project page and the
// About page. Real photos only, every photo from lib/projectDetails.ts.
import { PROJECTS } from "../../lib/seed";
import { PROJECT_DETAILS, ProjectPhoto } from "../../lib/projectDetails";
import { GallerySection } from "../../components/GallerySection";

// CACHING 7 Dec 2026 (user order: site must be live and fast, full
// autonomy): this public page is cached for 60 seconds (ISR). It reads
// only seed data (no Firestore), so caching it costs nothing and it
// answers instantly. The root layout is force-dynamic, so this page
// opts back into static with force-static.
export const dynamic = "force-static";
export const revalidate = 60;

export const metadata = { title: "Gallery | Anngan" };

// A photo is a document if it is the allotment letter, a map if it
// is a location map, and a wide banner if it is the Al Ghani hero.
// Only plain photos go in the 16/10 grid; a wide banner gets a
// full-width row at its natural ratio. Maps and documents are not
// shown here at all; they stay on the project pages.
// BANNER 7 Dec 2026: the wide banner is classified by file, not by
// caption, so the caption can say what the image is instead of
// carrying the "marketing image" label the classifier used to need.
function isDocument(file: string, caption: string) {
  return file.includes("zamindar") || caption.toLowerCase().includes("allotment letter");
}
function isMap(file: string, caption: string) {
  return file.includes("-map") || caption.toLowerCase().includes("map");
}
function isWideBanner(file: string) {
  return file.includes("alghani-hero");
}
function splitPhotos(photos: ProjectPhoto[]) {
  return {
    gridPhotos: photos.filter(
      (ph) => !isDocument(ph.file, ph.caption) && !isMap(ph.file, ph.caption) && !isWideBanner(ph.file)
    ),
    widePhotos: photos.filter(
      (ph) => !isDocument(ph.file, ph.caption) && !isMap(ph.file, ph.caption) && isWideBanner(ph.file)
    ),
  };
}

export default function GalleryPage() {
  const sections = ["proj-1", "proj-3"]
    .map((id) => ({ id, p: PROJECTS.find((x) => x.id === id), d: PROJECT_DETAILS[id] }))
    .filter((s) => s.p && s.d);
  return (
    <div>
      <p className="text-sm text-gray-600">Home &rsaquo; Gallery</p>
      <h1 className="text-3xl font-bold text-navy mt-1">Gallery</h1>
      <p className="text-gray-600 mt-1">Real photos of MGH Pakistan, plus the Al Ghani Garden Phase 7 Lahore project banner.</p>
      {sections.map(({ id, p, d }) => {
        const { gridPhotos, widePhotos } = splitPhotos(d!.photos);
        return (
          <GallerySection
            key={id}
            name={p!.name}
            location={p!.loc && p!.loc !== p!.city ? `${p!.loc}, ${p!.city}` : p!.city}
            projectId={id}
            gridPhotos={gridPhotos}
            widePhotos={widePhotos}
          />
        );
      })}
    </div>
  );
}
