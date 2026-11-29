# Anngan App

The live Anngan website and office dashboard. Next.js 14, React 18,
TypeScript, Tailwind CSS, App Router. Backend: Firebase Auth (office
sign-in) and Firestore (database). Photos upload through Cloudinary
(free tier). Hosting: Vercel, every push to `main` deploys automatically.

Live site: https://anngan.vercel.app

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without Firebase config the app runs on the real
seed data in `lib/seed.ts` and shows a clear notice that Firebase is not
connected. Changes made in the dashboard are saved in the browser
(localStorage) in this mode.

## Connect Firebase

Real project, created 21 Nov 2026: **anngan**, project id **anngan-7a3ff**,
Firestore in Production mode, asia-south1, Spark plan $0/month. Firebase
Storage is not enabled, by choice, do not upgrade to Blaze: photo upload
uses Cloudinary instead.

The config is in `anggan-app/.env.local` (local only, never committed).
`.env.local.example` holds placeholders only. Eight variables:

- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`

Firestore rules: the rules in `firestore.rules` are published in the
Firebase console (last published 27 Nov 2026, including the enquiry
validation rule). If the rules file changes, re-publish from the console:
Firestore, Rules, paste the file, Publish.

## Office sign-in

The office login is at `/office-login`, email and password only, no Google
button, no public link. Only two accounts can sign in: the CEO and the SEO.
A signed-in account that is not one of those two is signed straight out.
The old demo account is deleted.

## Photo upload

Photo upload uses Cloudinary (free account, cloud name `jnlwr71e`,
unsigned preset `anngan`, folder `anngan`, jpg/png/webp, 5 MB limit
enforced in code). Signed uploads are ready in code (server route
`/api/upload-signature`) but need `CLOUDINARY_API_KEY` and
`CLOUDINARY_API_SECRET` set in Vercel and the preset switched to Signed in
the Cloudinary dashboard.

## Data

`lib/seed.ts` holds the real data: 12 listings (9 for sale, 3 for rent),
7 projects, 13 agencies, 23 blogs (newest 27 Feb 2023 to 21 Dec 2022),
9 services, office contact. All listing photos live in `public/img/` and
are real photos. Two places still show "Photo coming soon": Pak China
Grain Market and Paragon City, Lahore, because no real photo exists yet.
Never invent or generate a photo.

## Deploy

Vercel project `anngan`, Root Directory `anggan-app`, 8 environment
variables (Production and Preview). Push to `main` and Vercel deploys
automatically. The domain switch (anngan.com) happens only after the owner
provides the registrar access.
