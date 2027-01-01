// Project detail body, client side: the project row (status and
// card image) is refreshed from Firestore, so a status the office
// sets in /admin (Sold Out, Coming Soon, Available) shows here with
// no code change and no redeploy. The facts, photos and products
// still come from lib/projectDetails.ts, unchanged. The page itself
// (app/projects/[id]/page.tsx) is a server component so the SEO
// fields saved in /admin can feed generateMetadata().
"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PROJECTS, LISTINGS, GRAIN_MARKET, Project, Listing, projectCategory } from "../../../lib/seed";
import { resolveProject, getSettings, getProjects, getListings, normalizeSlug } from "../../../lib/db";
import { projectCardSrc } from "../../../lib/siteContent";
import { SETTINGS, OfficeSettings } from "../../../lib/seed";
import { PROJECT_DETAILS } from "../../../lib/projectDetails";
import { EnquiryForm } from "../../../components/EnquiryForm";
import { ProjectFallback } from "../../../components/ProjectFallback";
import { ProjectGallery } from "../../../components/ProjectGallery";
import { GalleryLightbox } from "../../../components/Lightbox";
import { StatusBadge, CategoryBadge } from "../../../components/StatusBadge";
import { Reveal } from "../../../components/Reveal";
import { MghBlockA, MghBlockB } from "../../../components/MghExtraSections";

export function ProjectDetail({ id, initialProject }: { id: string; initialProject?: Project }) {
  // SEO 27 Nov 2026: resolves by id OR by a saved URL slug, so a
  // slug address opens the same project as the id address. A project
  // added in /admin is not in the seed, so the page waits for the
  // live lookup before saying "not found".
  const seedProject = PROJECTS.find((p) => p.id === id || normalizeSlug(p.slug || "") === normalizeSlug(id));
  // First-paint fix 30 Nov 2026: start from the server-resolved row
  // when the page passed one (it carries the live card photo and
  // live fields), otherwise the seed. The client-side lookup in
  // useEffect still refreshes the row after, for freshness.
  const initial = initialProject ?? seedProject;
  const [project, setProject] = useState<Project | undefined>(initial);
  const [checked, setChecked] = useState(!!initial);
  const [settings, setSettings] = useState<OfficeSettings>(SETTINGS);
  // Commercial section (owner order 1 Jan 2027, PDF batch 1): on the
  // Pak China page, list every commercial property on the whole
  // site, derived only from real data: projects whose category is
  // Commercial (Pak China first) and public listings whose type is
  // Commercial. Seed rows paint first, then live Firestore rows
  // replace them, so an office-added commercial project or listing
  // appears here with no code change. Nothing is invented: a group
  // with no rows shows an honest empty note.
  const isCommercialProject = (row: Project) =>
    (projectCategory(row) || "").trim().toLowerCase() === "commercial";
  const pakChinaFirst = (rows: Project[]) =>
    [...rows].sort((a, b) => (a.id === "proj-6" ? -1 : b.id === "proj-6" ? 1 : 0));
  const [commercialProjects, setCommercialProjects] = useState<Project[]>(
    pakChinaFirst(PROJECTS.filter(isCommercialProject))
  );
  const [commercialListings, setCommercialListings] = useState<Listing[]>(
    LISTINGS.filter((l) => l.type.trim().toLowerCase() === "commercial" && l.liveStatus === "live" && l.visible !== false)
  );
  useEffect(() => {
    getSettings().then((x) => setSettings(x)).catch(() => {});
    if (id === "proj-6") {
      getProjects().then((rows) => {
        const found = pakChinaFirst(rows.filter(isCommercialProject));
        if (found.length > 0) setCommercialProjects(found);
      }).catch(() => {});
      getListings().then((rows) => {
        setCommercialListings(rows.filter((l) => (l.type || "").trim().toLowerCase() === "commercial" && l.liveStatus === "live" && l.visible !== false));
      }).catch(() => {});
    }
    resolveProject(id).then((row) => {
      if (row) setProject(row);
      setChecked(true);
    }).catch(() => setChecked(true));
  }, [id]);
  if (!project && !checked) {
    return <p>Loading project...</p>;
  }
  if (!project) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-navy">Project not found</h1>
        <p className="text-gray-600 mt-2">This project does not exist on anngan.com.</p>
        <p className="mt-4">
          <Link href="/projects" className="text-anngan-dark font-semibold underline">Back to all projects</Link>
        </p>
      </div>
    );
  }
  const p = project;
  const d = PROJECT_DETAILS[p.id];
  if (!d) {
    return (
      <div>
        <h1 className="text-3xl font-bold text-navy">{p.name}</h1>
        <p className="text-gray-600 mt-2">Details for this project are not published yet. Call {settings.phone}.</p>
        <p className="mt-4">
          <Link href="/projects" className="text-anngan-dark font-semibold underline">Back to all projects</Link>
        </p>
      </div>
    );
  }

  // The Zamindar File allotment letter is a document scan, not a gallery
  // photo. It lives in its own full-width row below the gallery, centred
  // and bounded, so the gallery grid never ends with an empty column.
  // The map is the same: small text in it, so it gets its own
  // full-width row ("Where is it"), never squeezed into the photo grid.
  const isDocument = (file: string, caption: string) =>
    file.includes("zamindar") || caption.toLowerCase().includes("allotment letter");
  const isMap = (file: string, caption: string) =>
    file.includes("-map") || caption.toLowerCase().includes("map");
  const galleryPhotos = d.photos.filter((ph) => !isDocument(ph.file, ph.caption) && !isMap(ph.file, ph.caption));
  const mapPhotos = d.photos.filter((ph) => isMap(ph.file, ph.caption) && !isDocument(ph.file, ph.caption));
  const documentPhotos = d.photos.filter((ph) => isDocument(ph.file, ph.caption));
  const galleryCount = galleryPhotos.length;

  // A card photo set in /admin (p.cardImg) is the project's cover, but
  // the detail gallery is built only from d.photos, so a project with
  // no detail photos showed "Photo coming soon" even after the office
  // set a card photo. When the detail gallery is empty, show the card
  // photo here instead, resolved the same way the card resolves it
  // (projectCardSrc: a full URL as-is, a bare file name from /img).
  // It is never passed to ProjectGallery, which renders /img/${file}
  // and would mangle a full URL. The fallback stays only when there
  // is truly no photo at all.
  const cardSrc = projectCardSrc(p);
  const noDetailPhotos = galleryCount === 0 && mapPhotos.length === 0 && documentPhotos.length === 0;

  return (
    <div>
      <Reveal>
        <p className="text-sm">
          <Link href="/projects" className="text-anngan-dark font-semibold">
            All projects
          </Link>
          <span className="text-gray-600"> / {p.name}</span>
        </p>
        <h1 className="text-3xl font-bold text-navy mt-2">{p.name} <StatusBadge status={p.status} big /> <CategoryBadge category={projectCategory(p)} big /></h1>
        <p className="text-gray-600 mt-1">
          {p.loc && p.loc !== p.city ? `${p.loc}, ${p.city}` : p.city}
        </p>
        {p.status === "Sold Out" ? (
          <p className="mt-3 bg-red-50 border border-red-200 text-red-900 rounded-lg px-4 py-3 text-sm font-semibold">
            This project is sold out. Call the office if you want to be told about resale files or the next launch.
          </p>
        ) : null}
        {p.status === "Coming Soon" ? (
          <p className="mt-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg px-4 py-3 text-sm font-semibold">
            This project is coming soon. Call the office to be told when bookings open.
          </p>
        ) : null}
        <p className="mt-3">{d.intro}</p>
      </Reveal>

      {p.details && (
        <section className="rounded-xl border border-gray-200 bg-white shadow-sm p-5 mt-6">
          <h2 className="font-bold text-navy text-lg">From the office</h2>
          <p className="text-sm text-gray-700 mt-2 leading-relaxed whitespace-pre-line">{p.details}</p>
        </section>
      )}

      {p.id === "proj-1" ? <MghBlockA /> : null}

      <ProjectGallery galleryPhotos={galleryPhotos} mapPhotos={mapPhotos} documentPhotos={documentPhotos} />

      {noDetailPhotos && cardSrc ? (
        <div className="mt-6">
          <h2 className="text-xl font-bold text-navy">{p.id === "proj-6" ? "Project impression" : "Photos"}</h2>
          <p className="text-sm text-gray-600 mt-1">Tap a photo to see it big.</p>
          <GalleryLightbox images={[{ src: cardSrc, alt: p.name }]}>
            {(open) => (
              <figure className="mt-4">
                <button type="button" onClick={() => open(0)} className="block w-full text-left focus:outline-none focus:ring-2 focus:ring-anngan rounded-lg" aria-label={"Zoom photo: " + p.name}>
                  <Image src={cardSrc} alt={p.name} width={1200} height={750} className="w-full aspect-[16/10] rounded-lg object-contain bg-white border border-gray-200" loading="eager" sizes="100vw" />
                </button>
                <figcaption className="font-bold text-navy mt-2">{p.name}</figcaption>
                {p.id === "proj-6" ? (
                  <p className="text-sm text-gray-600 mt-1">This gate image is a project impression (render), not a real site photo. Real photo coming soon: no verified, permitted Pak China Grain Market photo is published yet.</p>
                ) : null}
              </figure>
            )}
          </GalleryLightbox>
        </div>
      ) : null}

      {noDetailPhotos && !cardSrc ? (
        <div className="mt-5 rounded-lg overflow-hidden">
          <ProjectFallback name={p.name} loc={p.loc} className="w-full h-56" />
          {p.id === "proj-6" ? (
            <p className="text-sm text-gray-600 mt-2">Photo coming soon. No verified Pak China Grain Market photo is published yet, so no other project photo or render is shown in its place.</p>
          ) : null}
        </div>
      ) : null}

      <Reveal>
        <div className="grid gap-6 mt-8 lg:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold text-navy">Project facts</h2>
          <dl className="mt-3 border border-gray-200 rounded-lg divide-y divide-gray-200 bg-white">
            {d.facts.map((f) => (
              <div key={f.label} className="grid grid-cols-3 gap-2 px-4 py-2 text-sm">
                <dt className="font-semibold text-navy">{f.label}</dt>
                <dd className="col-span-2">{f.value}</dd>
              </div>
            ))}
          </dl>
          {d.website ? (
            <p className="mt-3 text-sm">
              Visit the project website:{" "}
              <a
                href={d.website.url}
                target="_blank"
                rel="noopener"
                className="text-anngan-dark font-semibold underline"
              >
                {d.website.label}
              </a>
            </p>
          ) : null}
          {d.note ? <p className="mt-3 text-sm text-gray-600">{d.note}</p> : null}

          {p.id === "proj-6" ? (
            <div className="mt-6">
              <h2 className="text-xl font-bold text-navy">Shop plan</h2>
              <table className="w-full text-sm mt-3 border border-gray-200 rounded-lg bg-white">
                <thead>
                  <tr className="bg-navy text-white text-left">
                    <th className="px-3 py-2">Shop size</th>
                    <th className="px-3 py-2">Price</th>
                    <th className="px-3 py-2">Rent quoted</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-gray-200">
                    <td className="px-3 py-2">2 Marla</td>
                    <td className="px-3 py-2">Rs 56 Lac</td>
                    <td className="px-3 py-2">Rs 25,000 per month</td>
                  </tr>
                  <tr className="border-t border-gray-200">
                    <td className="px-3 py-2">3 Marla</td>
                    <td className="px-3 py-2">Rs 84 Lac</td>
                    <td className="px-3 py-2">Rs 35,000 per month</td>
                  </tr>
                  <tr className="border-t border-gray-200">
                    <td className="px-3 py-2">4 Marla</td>
                    <td className="px-3 py-2">Rs 112 Lac</td>
                    <td className="px-3 py-2">Rs 45,000 per month</td>
                  </tr>
                </tbody>
              </table>
              <p className="text-sm text-gray-600 mt-2">
                25% down payment, 3-year easy installment plan. {GRAIN_MARKET.shops} shops
                on {GRAIN_MARKET.acres} acres, {GRAIN_MARKET.road}.
              </p>
            </div>
          ) : null}

          {d.products ? (
            <div className="mt-6">
              <h2 className="text-xl font-bold text-navy">What you can buy here</h2>
              <ul className="mt-3 space-y-3">
                {d.products.map((prod) => (
                  <li key={prod.title} id={prod.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")} className="border border-gray-200 rounded-lg p-3 bg-white scroll-mt-24">
                    <p className="font-semibold">{prod.title}</p>
                    <p className="text-sm text-gray-600 mt-1">{prod.text}</p>
                    {prod.link ? (
                      <p className="text-sm mt-2">
                        <a href={prod.link.url} target="_blank" rel="noopener" className="text-anngan-dark font-semibold underline break-words">
                          {prod.link.label}
                        </a>
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {p.id === "proj-1" ? (
            <div id="land-cost" className="mt-6 scroll-mt-24">
              <h2 className="text-xl font-bold text-navy">Land Cost</h2>
              <table className="w-full text-sm mt-3 border border-gray-200 rounded-lg bg-white">
                <thead>
                  <tr className="bg-navy text-white text-left">
                    <th className="px-3 py-2">Size</th>
                    <th className="px-3 py-2">File</th>
                    <th className="px-3 py-2">Land cost</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-gray-200">
                    <td className="px-3 py-2">5 Marla</td>
                    <td className="px-3 py-2">Zamidar File</td>
                    <td className="px-3 py-2">Rs 850,000</td>
                  </tr>
                  <tr className="border-t border-gray-200">
                    <td className="px-3 py-2">5 Marla</td>
                    <td className="px-3 py-2">Affidavit File</td>
                    <td className="px-3 py-2">Rs 950,000</td>
                  </tr>
                  <tr className="border-t border-gray-200">
                    <td className="px-3 py-2">10 Marla</td>
                    <td className="px-3 py-2">Affidavit File</td>
                    <td className="px-3 py-2">Rs 1,750,000</td>
                  </tr>
                  <tr className="border-t border-gray-200">
                    <td className="px-3 py-2">1 Kanal</td>
                    <td className="px-3 py-2">Affidavit File</td>
                    <td className="px-3 py-2">Rs 2,760,000</td>
                  </tr>
                </tbody>
              </table>
              <p className="text-sm text-gray-600 mt-2">Open land available. Land for societies.</p>
            </div>
          ) : null}

          {d.amenities ? (
            <div className="mt-6">
              <h2 className="text-xl font-bold text-navy">On site</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {d.amenities.map((a) => (
                  <li
                    key={a}
                    className="border border-gray-200 rounded-full px-3 py-1 text-sm bg-white"
                  >
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div>
          <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
            <h2 className="font-bold text-navy text-lg">Talk to the office about {p.name}</h2>
            <div className="flex gap-2 mt-3 flex-wrap">
              <a href={"tel:+" + settings.phone.replace(/[^0-9]/g, "").replace(/^0+/, "")} className="bg-[#004274] text-white px-4 py-2.5 rounded min-h-[48px] inline-flex items-center font-semibold">
                Call {settings.phone}
              </a>
              <a
                href={"https://wa.me/" + settings.whatsapp.replace(/[^0-9]/g, "")}
                target="_blank"
                rel="noopener"
                className="bg-green-700 text-white px-4 py-2.5 rounded min-h-[48px] inline-flex items-center font-semibold"
              >
                WhatsApp
              </a>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              File rates change with the market. Call for today&apos;s rate.
            </p>
          </div>
          <div className="mt-4">
            <EnquiryForm asked={p.name} heading="Ask about this project" compact />
          </div>
          <p className="mt-4 text-sm">
            <Link href="/projects" className="text-anngan-dark font-semibold underline">
              Back to all projects
            </Link>
          </p>
        </div>
        </div>
      </Reveal>

            {p.id === "proj-6" ? (
        <section className="mt-12" aria-label="All commercial properties">
          <h2 className="text-2xl font-bold text-navy">All commercial properties on anngan.com</h2>
          <p className="text-sm text-gray-600 mt-2 max-w-3xl">
            Every commercial project and commercial listing published on this website, in one place.
            Pak China Grain Market is first. Prices and availability change, so call the office on
            +92 3008523399 or WhatsApp the office before you visit or pay anything.
          </p>
          <div className="flex gap-2 mt-4 flex-wrap">
            <a href="tel:+923008523399" className="bg-[#004274] text-white px-4 py-2.5 rounded min-h-[48px] inline-flex items-center font-semibold">
              Call +92 3008523399
            </a>
            <a href="https://wa.me/923008523399" target="_blank" rel="noopener" className="bg-green-700 text-white px-4 py-2.5 rounded min-h-[48px] inline-flex items-center font-semibold">
              WhatsApp the office
            </a>
          </div>

          <h3 className="text-xl font-bold text-navy mt-8">Commercial projects ({commercialProjects.length})</h3>
          {commercialProjects.length === 0 ? (
            <p className="mt-3 text-sm text-gray-600 border border-gray-200 rounded-lg p-4 bg-white">
              No commercial projects are published on this website yet. Call +92 3008523399 and the office will tell you what is available.
            </p>
          ) : (
            <div className="grid gap-4 mt-4 sm:grid-cols-2">
              {commercialProjects.map((row) => (
                <article key={row.id} className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm">
                  <p className="font-bold text-navy">{row.name} <StatusBadge status={row.status} /> <CategoryBadge category={projectCategory(row)} /></p>
                  <p className="text-sm text-gray-600 mt-1">{row.loc && row.loc !== row.city ? `${row.loc}, ${row.city}` : row.city}</p>
                  {row.note ? <p className="text-sm text-gray-700 mt-2">{row.note}</p> : null}
                  {row.id === "proj-6" ? (
                    <p className="text-sm text-gray-700 mt-2">
                      Shops: {GRAIN_MARKET.prices.map((x) => `${x.size} ${x.price}`).join(", ")}. {GRAIN_MARKET.shops} shops on {GRAIN_MARKET.acres} acres, {GRAIN_MARKET.road}.
                    </p>
                  ) : null}
                  <p className="mt-3">
                    {row.id === p.id ? (
                      <span className="text-sm font-semibold text-anngan-dark">You are on this project page.</span>
                    ) : (
                      <Link href={"/projects/" + row.id} className="text-anngan-dark font-semibold underline text-sm">View this commercial project</Link>
                    )}
                  </p>
                </article>
              ))}
            </div>
          )}

          <h3 className="text-xl font-bold text-navy mt-8">Commercial listings ({commercialListings.length})</h3>
          {commercialListings.length === 0 ? (
            <p className="mt-3 text-sm text-gray-600 border border-gray-200 rounded-lg p-4 bg-white">
              No commercial listings are published on this website yet. The commercial project above is the commercial property on anngan.com today. Call +92 3008523399 or WhatsApp the office for current commercial availability.
            </p>
          ) : (
            <div className="grid gap-4 mt-4 sm:grid-cols-2">
              {commercialListings.map((row) => (
                <article key={row.id} className="border border-gray-200 rounded-xl p-4 bg-white shadow-sm">
                  <p className="font-bold text-navy">{row.title}</p>
                  <p className="text-sm text-gray-600 mt-1">{row.loc}, {row.city}</p>
                  <p className="text-sm text-gray-700 mt-2">{row.size} - {row.price}{row.status === "Sold out" ? " - Sold out" : ""}</p>
                  <p className="mt-3">
                    <Link href={"/properties/" + row.id} className="text-anngan-dark font-semibold underline text-sm">View this commercial listing</Link>
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {p.id === "proj-1" ? <MghBlockB /> : null}
    </div>
  );
}
