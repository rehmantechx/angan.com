// Gallery page, 4 Dec 2026 (user order): one page with the real
// photos of MGH Pakistan and Al Ghani Garden Phase 7 Lahore, in the
// same gallery style as the project pages (equal 16/10 boxes,
// object-contain, nothing cut, tap to zoom). No invented photos:
// every photo comes from lib/projectDetails.ts. The Serene Farm
// Houses photo is gone from the MGH set (removed 4 Dec 2026).
import Link from "next/link";
import { PROJECTS } from "../../lib/seed";
import { PROJECT_DETAILS, ProjectPhoto } from "../../lib/projectDetails";
import { ProjectGallery } from "../../components/ProjectGallery";

export const metadata = { title: "Gallery | Anngan" };

// Same split as the project detail page: the map and the allotment
// letter render in their own rows, not in the photo grid.
function splitPhotos(photos: ProjectPhoto[]) {
  const isDocument = (file: string, caption: string) =>
    file.includes("zamindar") || caption.toLowerCase().includes("allotment letter");
  const isMap = (file: string, caption: string) =>
    file.includes("-map") || caption.toLowerCase().includes("map");
  return {
    galleryPhotos: photos.filter((ph) => !isDocument(ph.file, ph.caption) && !isMap(ph.file, ph.caption)),
    mapPhotos: photos.filter((ph) => isMap(ph.file, ph.caption) && !isDocument(ph.file, ph.caption)),
    documentPhotos: photos.filter((ph) => isDocument(ph.file, ph.caption)),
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
        const { galleryPhotos, mapPhotos, documentPhotos } = splitPhotos(d!.photos);
        return (
          <section key={id} className="mt-8">
            <h2 className="text-2xl font-bold text-navy">{p!.name}</h2>
            <p className="text-sm text-gray-600 mt-1">
              {p!.loc && p!.loc !== p!.city ? `${p!.loc}, ${p!.city}` : p!.city}
            </p>
            <ProjectGallery galleryPhotos={galleryPhotos} mapPhotos={mapPhotos} documentPhotos={documentPhotos} />
            <p className="mt-4">
              <Link href={`/projects/${id}`} className="btn btn-outline-navy">
                View project
              </Link>
            </p>
          </section>
        );
      })}
    </div>
  );
}
