// Gallery page, rebuilt 4 Dec 2026 (user order: the gallery layout
// was bad). A dedicated photo gallery, not the project detail layout.
// Photos only, in one uniform 16/10 grid. Wide images (the Al Ghani
// marketing banner and the maps) get full-width rows at their
// natural ratio, so nothing is letterboxed and no grid cell is left
// empty. The Zamindar File letter is a document, not a photo, so it
// is not shown here; it still lives on the MGH project page and the
// About page. Real photos only, every photo from lib/projectDetails.ts.
import { PROJECTS } from "../../lib/seed";
import { PROJECT_DETAILS, ProjectPhoto } from "../../lib/projectDetails";
import { GallerySection } from "../../components/GallerySection";

export const metadata = { title: "Gallery | Anngan" };

// A photo is a document if it is the allotment letter, a map if it
// is a location map, and a wide banner if it is a marketing image.
// Only plain photos go in the 16/10 grid; maps and wide banners get
// full-width rows at their natural ratio.
function isDocument(file: string, caption: string) {
  return file.includes("zamindar") || caption.toLowerCase().includes("allotment letter");
}
function isMap(file: string, caption: string) {
  return file.includes("-map") || caption.toLowerCase().includes("map");
}
function isWideBanner(file: string, caption: string) {
  return caption.toLowerCase().includes("marketing image");
}
function splitPhotos(photos: ProjectPhoto[]) {
  return {
    gridPhotos: photos.filter(
      (ph) => !isDocument(ph.file, ph.caption) && !isMap(ph.file, ph.caption) && !isWideBanner(ph.file, ph.caption)
    ),
    widePhotos: photos.filter(
      (ph) => !isDocument(ph.file, ph.caption) && (isMap(ph.file, ph.caption) || isWideBanner(ph.file, ph.caption))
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
      <p className="text-gray-600 mt-1">Real photos of MGH Pakistan and Al Ghani Garden Phase 7 Lahore.</p>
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
