// Custom Next.js server for the hosting deployment (migration Phase 5).
//
// cPanel runs Node apps through "Setup Node.js App" (CloudLinux Node.js
// Selector + Phusion Passenger). Passenger does NOT run `npm start`; it
// loads a startup file directly, so the app needs this plain server
// entry point. It creates the Next.js app in production mode, hands
// every request to Next's request handler, and listens on the port
// Passenger sets in process.env.PORT (never a hardcoded port).
//
// Local test:  PORT=3000 MYSQL_HOST=localhost MYSQL_DATABASE=anngan_test
//               node server.js
// Vercel is unaffected: Vercel keeps using `next start` / `next build`
// and never touches this file.
"use strict";

const http = require("http");
const next = require("next");

const port = parseInt(process.env.PORT || "3000", 10);
const hostname = "0.0.0.0";

const app = next({ dev: false });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = http.createServer((req, res) => {
    handle(req, res);
  });
  server.listen(port, hostname, () => {
    console.log(
      "Anngan ready on http://" + hostname + ":" + port +
      " (NODE_ENV=" + process.env.NODE_ENV + ")"
    );
  });
});
