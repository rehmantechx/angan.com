# Anngan hosting deployment runbook (migration Phase 5)

Deploy the Anngan site (Next.js 14 app in `anggan-app/`) onto the cPanel
hosting server (account `annganco`, server s830, primary domain
`anngan.com`) so it runs from MySQL instead of Firebase.

## What this phase does and does not do

- DOES: prepare the code for the hosting server (custom `server.js`
  entry point, this runbook, `.env.production.example`) and verify the
  production build and the custom server locally.
- DOES NOT: change DNS, touch the live site, or touch the live MySQL.
  The live site at anngan.com stays on Vercel + Firebase, live since
  7 Dec 2026 18:18 PKT, untouched until Phase 6. NO DNS change happens
  in Phase 5. Pointing anngan.com at the hosting server is Phase 6
  and happens only after the user confirms it.
- The hosting version is tested on the hosting server address first
  (the default address cPanel gives the Node.js app), never on
  anngan.com, until Phase 6.

## How the hosting runs the app

cPanel runs Node apps through "Setup Node.js App" (CloudLinux Node.js
Selector + Phusion Passenger). Passenger does NOT run `npm start`; it
loads a startup file directly. That file is `server.js` in
`anggan-app/`: a plain custom Next.js server that creates the app with
`dev: false`, hands every request to Next's request handler, and listens
on `process.env.PORT` (set by Passenger) on `0.0.0.0`. It never hardcodes
a port.

Facts from the hosting capability check (7 Dec 2026):

- Node.js versions offered include 18.20.8 (use this), 20.20.2, 22.23.5.
  Next.js 14 needs Node 18.17+, so 18.20.8 is fine.
- Physical memory limit 2 GB.
- Terminal and git 2.56.0 available.
- `npm` is NOT in the Terminal default path but comes with the Node.js
  app setup. If `npm` is not found in Terminal, use the Node.js app's
  "Run npm install" action, or the full path from the app environment.
- phpMyAdmin import up to 512 MB.
- The hosting MySQL host is `localhost` from the server. The live
  database `annganco_anngan` exists with 62 rows (listings 12, projects
  5, blogs 23, agencies 12, services 9, settings 1, enquiries 0,
  users 0).

Build memory measured locally (7 Dec 2026): `npm run build` peaks at
about 1,391 MB RSS. That is under the 2 GB hosting limit but close
(about 70 percent), so building on the server should work but has
little headroom. If the server build fails with out-of-memory, do NOT
force it: report back. The fallback is building locally and
transferring the `.next` folder, which the parent arranges separately.

## Step 0. Prerequisites, do these FIRST

Do both of these before creating the Node.js app. Until they are done,
office login on the hosting version answers 401.

### 0a. Create the sessions table in the live MySQL

In cPanel, open phpMyAdmin, open the `annganco_anngan` database, click
the SQL tab, and run this statement (copied from `db/schema.sql`):

```sql
CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(128) NOT NULL,
  user_id VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  role ENUM('Full access', 'Staff', 'View only') NOT NULL,
  created_at DATETIME NOT NULL,
  expires_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  KEY idx_sessions_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

### 0b. Insert the two office users in the live MySQL

1. Pick the two office passwords (CEO and SEO). Each must be at least
   10 characters. Do NOT write them in any file, chat message or
   commit. Type them into the command below and nowhere else.
2. From the repo root, run, with the passwords as environment
   variables:

```bash
OFFICE_PASSWORD_CEO='<ceo password>' \
OFFICE_PASSWORD_SEO='<seo password>' \
node scripts/set-office-passwords.js
```

The script prints two SQL INSERT statements carrying bcrypt hashes.
It never prints a password. Copy both statements.

3. In phpMyAdmin, open the `annganco_anngan` database, click the SQL
   tab, paste both statements, click Go. Both rows upsert: running the
   statements again only replaces the hash.
4. Office login on the hosting version then works with those two
   passwords. The demo account `demo@anngan.com` is untouched and
   stays on Firebase/Google.

## Step 1. Create the Node.js app in cPanel

In cPanel, open "Setup Node.js App" and create an application with:

- Node.js version: 18.20.8
- Application mode: Production
- Application root: outside `public_html`, for example
  `/home/annganco/anggan-app`
- Application URL: leave the domain as the server default for
  testing. Do NOT point anngan.com at it yet (that is Phase 6).
- Application startup file: `server.js`

Note the application URL cPanel gives you. Every test in Step 5 uses
that address.

## Step 2. Get the code onto the server

Open cPanel Terminal, then:

```bash
cd /home/annganco/anggan-app
git clone https://github.com/rehmantechx/angan.com.git repo
cd repo/anggan-app
```

If the repo is already there, update it instead:

```bash
cd /home/annganco/anggan-app/repo
git pull
cd anggan-app
```

Check the code is the Phase 5 code: `server.js` must exist in
`anggan-app/` and `git log --oneline -1` must show the Phase 5 commit.

## Step 3. Install dependencies and build

In the same Terminal, in `anggan-app/`:

```bash
npm install
npm run build
```

Notes:

- If `npm` is not found in Terminal, use the Node.js app's
  "Run npm install" action in cPanel, or the full path to npm from the
  Node.js app environment. `npm` comes with the Node.js app setup, it
  is only missing from the Terminal default path.
- `npm run build` must exit 0 with no TypeScript errors. Locally it
  peaks at about 1,391 MB, under the 2 GB limit but close. If the
  server build fails with out-of-memory, stop and report back. Do NOT
  force it and do NOT change the code to make the build smaller. The
  fallback (build locally, transfer the `.next` folder) is arranged
  separately by the parent.
- Do NOT run `npm run dev` on the server.

## Step 4. Set the environment variables

In the Node.js app settings in cPanel, set these variables (names
only, never paste values into chat or any file):

| Variable | Value |
| --- | --- |
| `MYSQL_HOST` | `localhost` |
| `MYSQL_USER` | `annganco_anngan_user` |
| `MYSQL_PASSWORD` | the MySQL user password, taken from the Secure Vault, never in chat |
| `MYSQL_DATABASE` | `annganco_anngan` |
| `CLOUDINARY_API_KEY` | only if the signed-upload setup is done |
| `CLOUDINARY_API_SECRET` | only if the signed-upload setup is done |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | only if the signed-upload setup is done |

Leave every `NEXT_PUBLIC_FIREBASE_*` variable UNSET on the hosting
version. Why: the data layer uses MySQL whenever `MYSQL_DATABASE`
and `MYSQL_USER` are set (Phase 3 dual mode), and Firebase stays as
the fallback only when they are absent. Setting the Firebase keys as
well would not break MySQL mode, but leaving them unset makes it
certain the hosting version reads and writes MySQL only, and keeps
the Firebase keys off the hosting server.

If the signed-upload setup is NOT done, leave the three Cloudinary
variables unset too. The unsigned upload preset keeps working, and
the photo link field in /admin stays the fallback.

## Step 5. Start the app and test it

1. Start (or restart) the Node.js app from the cPanel Node.js app
   page. Passenger loads `server.js`. The app log should show the
   startup line: `Anngan ready on http://0.0.0.0:<port>`.
2. Open the hosting server address (the application URL from Step 1)
   in a browser and check every page below. Record the HTTP status
   and the content marker for each. All pages must answer 200.

| URL | Must contain |
| --- | --- |
| `/` | WELCOME TO ANNGAN.COM |
| `/properties` | Properties |
| `/properties/karachi-shamsi` | Shamsi Society |
| `/projects` | Projects |
| `/projects/proj-1` | Project |
| `/societies` | Societies |
| `/societies/dha-lahore` | DHA |
| `/societies/city/lahore` | Lahore |
| `/blogs` | Blog |
| `/blogs/blog-1` | PSL |
| `/contact` | Contact |
| `/gallery` | Gallery |
| `/tools` | Tools |
| `/services` | Services |
| `/services/service-1` | Service |
| `/about` | About |
| `/companies` | Companies |
| `/office-login` | Office |
| `/admin` | the office login page (redirects there when not signed in) |
| `/create-listing` | Create |
| `/signin` | Sign in to list a property |

3. Check the API: `GET /api/listings` must return 12 listings, and
   `GET /api/settings` must contain the 98D phone number 3008523399.
4. Test office login: sign in at `/office-login` with the real office
   credentials set in Step 0b, open `/admin`, and save one small
   change (for example edit a setting and save it), then confirm the
   change shows on the site. A wrong password must answer 401.

Local verification done 7 Dec 2026 (sandbox, `node server.js`,
MySQL test database `anngan_test`, same 62 rows): every page above
answered 200 with its marker, `/api/listings` returned 12,
`/api/settings` contained 3008523399, office login with a test user
returned 200 and set the `anngan_session` cookie, `/api/auth/me`
returned the signed-in user, a wrong password returned 401, logout
returned 200, and `next start` still works with the same build
(Vercel path unaffected). The test user and its sessions were deleted
after the test.

## Step 6. Report back

Report: the hosting server address, the page-by-page status and
markers, the API and office login results, and any error from the app
log. If any page fails, include the exact error from the log and stop:
do NOT change DNS and do NOT edit the live site.

## Where things live, and how to restart or read logs

- The app lives outside `public_html`, at the application root from
  Step 1 (for example `/home/annganco/anggan-app`). Nothing is served
  from `public_html` by this app.
- Restart: from the cPanel "Setup Node.js App" page, use Restart on
  the application. After a restart, Passenger reloads `server.js`.
  If the process stops after being idle, the first visitor may wait
  10 to 20 seconds while Passenger starts it again. That is normal
  for this setup.
- Logs: the Node.js app page in cPanel shows the app log (stdout and
  stderr). The startup line `Anngan ready on http://0.0.0.0:<port>`
  confirms the server started. Any crash shows there first.
- To update the code later: `git pull` in the repo on the server,
  `npm run build` again, then Restart the app in cPanel.
- The Vercel site stays live and untouched until Phase 6. No DNS
  change happens in Phase 5.
