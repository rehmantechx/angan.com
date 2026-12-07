// Set the two office login passwords in the MySQL users table
// (migration Phase 4). This script NEVER prints a password, real
// or test: it only prints two SQL INSERT statements carrying the
// bcrypt hashes, and the parent pastes those into phpMyAdmin.
//
// HOW THE PARENT RUNS IT (live MySQL, from the repo root):
//   1. Pick the two office passwords. Each must be at least 10
//      characters. Do NOT write them in any file, chat message or
//      commit; type them into the command below and nowhere else.
//   2. Run, with the passwords as environment variables:
//        OFFICE_PASSWORD_CEO='<ceo password>' \
//        OFFICE_PASSWORD_SEO='<seo password>' \
//        node scripts/set-office-passwords.js
//      (On Windows PowerShell use $env:OFFICE_PASSWORD_CEO='...' etc.)
//   3. Copy the two printed INSERT statements. The sessions table
//      must already exist in the live MySQL (db/schema.sql, Phase 3);
//      the users table already has the password_hash column.
//   4. In phpMyAdmin, open the live database, click the SQL tab,
//      paste both statements, click Go. Both rows upsert: running
//      the statements again only replaces the hash.
//   5. Office login on the hosting version then works with those
//      two passwords. The demo account demo@anngan.com is untouched
//      and stays on Firebase/Google.
//
// The script reads the passwords only from the environment and
// fails with a clear message when either is missing or shorter
// than 10 characters. Hashes use bcrypt cost 10, the same cost
// the login route checks with.
"use strict";

const path = require("path");

const bcrypt = require(
  require.resolve("bcryptjs", { paths: [path.join(__dirname, "..", "anggan-app")] })
);

function fail(message) {
  console.error("set-office-passwords: " + message);
  process.exit(1);
}

const ceoPassword = process.env.OFFICE_PASSWORD_CEO || "";
const seoPassword = process.env.OFFICE_PASSWORD_SEO || "";
if (!ceoPassword) fail("OFFICE_PASSWORD_CEO is not set. Pass it as an environment variable, never in a file.");
if (!seoPassword) fail("OFFICE_PASSWORD_SEO is not set. Pass it as an environment variable, never in a file.");
if (ceoPassword.length < 10) fail("OFFICE_PASSWORD_CEO is shorter than 10 characters. Pick a longer password.");
if (seoPassword.length < 10) fail("OFFICE_PASSWORD_SEO is shorter than 10 characters. Pick a longer password.");

function sqlQuote(value) {
  return "'" + String(value).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
}

function insertFor(email, name, password) {
  const hash = bcrypt.hashSync(password, 10);
  return (
    "INSERT INTO users (id, email, password_hash, name, role) VALUES (" +
    [sqlQuote(email), sqlQuote(email), sqlQuote(hash), sqlQuote(name), sqlQuote("Full access")].join(", ") +
    ") ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash);"
  );
}

console.log("-- Office login passwords, bcrypt hashes (migration Phase 4).");
console.log("-- Paste both statements into phpMyAdmin, SQL tab, live database, Go.");
console.log(insertFor("ceo@anngan.com", "Office owner (CEO)", ceoPassword));
console.log(insertFor("seo@anngan.com", "Office (SEO)", seoPassword));
