# Anngan

Anngan (anngan.com) is a real estate service based in Paragon City, Lahore,
Pakistan. This repository holds the live website and its office dashboard.

Live site: https://anngan.vercel.app (anngan.com points here once the domain
is connected).

## What it is

- Public website: property listings, projects, societies guide, tools,
  blogs, and contact. Everything on it is real: real listings, real
  projects, real photos, no placeholder content.
- Office dashboard: the office team manages listings, projects, enquiries,
  and website content themselves, no developer needed.

## Tech stack

- Next.js 14, React 18, TypeScript, Tailwind CSS, App Router
- Firebase: Firestore (database) and Firebase Auth (office sign-in)
- Cloudinary: photo uploads (free tier)
- Vercel: hosting, every push to `main` deploys automatically

## Run locally

```bash
cd anggan-app
npm install
npm run dev
```

Open http://localhost:3000.

## Environment variables

Copy `anggan-app/.env.local.example` to `anggan-app/.env.local` and fill in
the values from the Firebase console and the Cloudinary dashboard. Never
commit `.env.local`. Eight variables: the six `NEXT_PUBLIC_FIREBASE_*`
values plus `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` and
`NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`.

## Project structure

```
anggan-app/               The live website and office dashboard
  app/                    Pages and routes (public site, /admin, /office-login)
  components/             Shared UI (cards, gallery, lightbox, forms)
  lib/                    Data, search, auth, upload, formatting
  public/img/             Real photos only
  firestore.rules         Database rules (public reads, office-only writes)
index.html, about.html…   Legacy static site (repo root), still live on
                          GitHub Pages, kept for reference
assets/                   Legacy static site files
SOURCES.md                Photo sources
```

## Office dashboard

- Sign in at `/office-login` with an office email and password. Only the
  CEO and the SEO accounts can sign in. There is no public link to the
  login page.
- The dashboard has 16 sections: Overview, Listings, Enquiries, Projects,
  Societies, Agencies, Services, Companies, Blogs, Home page, Top photos,
  About and team, Top bar and footer, Contact and legal, Office details,
  Office staff.
- A new listing needs at least 3 photos. New listings wait for approval
  before they show on the public site.

## Data

12 live listings (9 for sale, 3 for rent), 7 projects, 13 agencies,
23 blogs, 9 services. All content is real. Two places still show
"Photo coming soon" (Pak China Grain Market and Paragon City, Lahore)
because no real photo exists for them yet.

## Security

- No WordPress. Security headers and a content security policy are set in
  `next.config.js`.
- Firestore rules allow public reads and office-only writes, with strict
  validation on public enquiry submissions.
- Photo uploads go through Cloudinary with file type and size guards.

## Colours

Red #DD3333, dark blue #004274, gold #DDB78B.

## Contact

Anngan, 57-S, 2nd Floor, Imperial Homes, Paragon City, Lahore, Pakistan.
Phone +92 304 1111 698. Email info@anngan.com.
