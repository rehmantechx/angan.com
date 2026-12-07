// The two fixed office accounts. Server-safe: this file has no
// "use client" marker and imports nothing, so both the browser
// auth context (lib/auth-context.tsx) and the server login route
// (app/api/auth/login/route.ts) can import it. It must stay that
// way: importing OFFICE_EMAILS from the client-marked
// auth-context.tsx into a server route breaks at runtime, because
// Next treats a "use client" module as a client component.
// Email addresses only, no passwords here, the repo is public.
export const OFFICE_EMAILS = ["ceo@anngan.com", "seo@anngan.com"];
