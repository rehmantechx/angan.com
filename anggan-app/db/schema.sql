-- Anngan website: MySQL schema for the Firestore to MySQL migration (Phase 1).
-- Target: MariaDB 10.6.28 on the customer's cPanel hosting. The site will
-- connect to MySQL via localhost. This file creates the tables only; it
-- moves no data and changes no application code.
-- Character set is utf8mb4 with utf8mb4_unicode_ci collation on every
-- table, so Urdu text and other special characters store correctly.
-- Field names and values match the Firestore documents exactly, as read
-- from anggan-app/lib/db.ts and anggan-app/lib/seed.ts. Firestore document
-- ids become the string primary keys; no auto-increment ids are assumed.
-- Array and object fields use the JSON type (MariaDB 10.6 stores JSON as
-- LONGTEXT with a JSON validity check).
-- Mapping, one line per table:
--   listings   mirrors Firestore collection listings (lib/seed.ts Listing)
--   projects   mirrors Firestore collection projects (lib/seed.ts Project)
--   blogs      mirrors Firestore collection blogs (lib/seed.ts Blog)
--   agencies   mirrors Firestore collection agencies (lib/seed.ts Agency)
--   services   mirrors Firestore collection services (lib/seed.ts Service)
--   settings   mirrors Firestore collection settings, single doc id 'office' (OfficeSettings)
--   enquiries  mirrors Firestore collection enquiries (lib/seed.ts Enquiry)
--   users      mirrors Firestore collection users (lib/db.ts OfficeUser)
-- The users table also carries password_hash (TEXT, NULL until set in
-- Phase 4), which is not a Firestore field; it holds the bcrypt hash
-- for the MySQL session auth that replaces Firebase Auth.
-- Schema and import agree: every column in anggan-app/db/import.sql
-- exists in the matching CREATE TABLE below (verified by parsing both
-- files). If the import fails with #1054 Unknown column, the tables in
-- MySQL were created from a different schema; drop the empty tables and
-- re-apply this file, then run import.sql.
-- Safe to run more than once: every table uses CREATE TABLE IF NOT EXISTS.
-- Existing installs created before 31 Dec 2026 need the team and
-- sales contact columns added once:
--   ALTER TABLE settings ADD COLUMN itTeam JSON NULL;
--   ALTER TABLE settings ADD COLUMN salesContactName VARCHAR(255) NULL;
--   ALTER TABLE settings ADD COLUMN salesContactRole VARCHAR(255) NULL;
--   ALTER TABLE settings ADD COLUMN salesContactPhone VARCHAR(32) NULL;
--   ALTER TABLE settings ADD COLUMN salesContactPhoto VARCHAR(512) NULL;

CREATE TABLE IF NOT EXISTS listings (
  id VARCHAR(128) NOT NULL,
  title VARCHAR(255) NOT NULL,
  price VARCHAR(64) NOT NULL,
  n BIGINT NOT NULL,
  beds TINYINT UNSIGNED NOT NULL,
  baths TINYINT UNSIGNED NOT NULL,
  size VARCHAR(32) NOT NULL,
  city VARCHAR(64) NOT NULL,
  loc VARCHAR(255) NOT NULL,
  type VARCHAR(32) NOT NULL,
  status ENUM('sale', 'rent', 'Sold out') NOT NULL,
  img VARCHAR(255) NOT NULL,
  photos JSON NULL,
  badge VARCHAR(64) NOT NULL,
  url VARCHAR(512) NOT NULL,
  liveStatus ENUM('live', 'pending', 'hidden') NOT NULL,
  visible BOOLEAN NOT NULL DEFAULT TRUE,
  createdAt VARCHAR(10) NOT NULL,
  submittedBy VARCHAR(255) NULL,
  metaTitle VARCHAR(255) NULL,
  metaDescription TEXT NULL,
  slug VARCHAR(80) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_listings_slug (slug),
  KEY idx_listings_city (city),
  KEY idx_listings_liveStatus (liveStatus),
  KEY idx_listings_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS projects (
  id VARCHAR(128) NOT NULL,
  name VARCHAR(255) NOT NULL,
  loc VARCHAR(128) NOT NULL,
  city VARCHAR(64) NOT NULL,
  page VARCHAR(255) NOT NULL,
  img VARCHAR(255) NOT NULL DEFAULT '',
  note TEXT NOT NULL,
  cardImg VARCHAR(255) NULL,
  status ENUM('Available', 'Coming Soon', 'Sold Out') NULL,
  details TEXT NULL,
  `order` INT NULL,
  metaTitle VARCHAR(255) NULL,
  metaDescription TEXT NULL,
  slug VARCHAR(80) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_projects_slug (slug),
  KEY idx_projects_order (`order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS blogs (
  id VARCHAR(128) NOT NULL,
  date VARCHAR(32) NOT NULL,
  title VARCHAR(512) NOT NULL,
  url VARCHAR(512) NOT NULL,
  coverImg VARCHAR(255) NULL,
  body LONGTEXT NULL,
  metaTitle VARCHAR(255) NULL,
  metaDescription TEXT NULL,
  slug VARCHAR(80) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_blogs_slug (slug),
  KEY idx_blogs_date (date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS agencies (
  id VARCHAR(128) NOT NULL,
  name VARCHAR(255) NOT NULL,
  logo VARCHAR(255) NOT NULL,
  logoUrl VARCHAR(512) NULL,
  link VARCHAR(512) NULL,
  `order` INT NULL,
  PRIMARY KEY (id),
  KEY idx_agencies_order (`order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS services (
  id VARCHAR(128) NOT NULL,
  name VARCHAR(255) NOT NULL,
  note TEXT NOT NULL,
  page VARCHAR(255) NOT NULL,
  details TEXT NULL,
  `order` INT NULL,
  PRIMARY KEY (id),
  KEY idx_services_order (`order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS settings (
  id VARCHAR(64) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  whatsapp VARCHAR(32) NOT NULL,
  email VARCHAR(255) NOT NULL,
  address VARCHAR(255) NOT NULL,
  ceo VARCHAR(255) NOT NULL,
  ceoPhoto VARCHAR(512) NULL,
  heroTitle VARCHAR(255) NULL,
  heroTagline VARCHAR(255) NULL,
  heroSlides JSON NULL,
  bannerImages JSON NULL,
  aboutStory TEXT NULL,
  team JSON NULL,
  itTeam JSON NULL,
  salesContactName VARCHAR(255) NULL,
  salesContactRole VARCHAR(255) NULL,
  salesContactPhone VARCHAR(32) NULL,
  salesContactPhoto VARCHAR(512) NULL,
  socialLinks JSON NULL,
  footerAbout TEXT NULL,
  footerCopyright VARCHAR(255) NULL,
  cityCards JSON NULL,
  homeHeadings JSON NULL,
  homeMghTitle VARCHAR(255) NULL,
  homeMghText TEXT NULL,
  homeSocieties JSON NULL,
  societies JSON NULL,
  societiesTitle VARCHAR(255) NULL,
  societiesIntro TEXT NULL,
  aboutIntro TEXT NULL,
  aboutVideos JSON NULL,
  aboutFaq JSON NULL,
  aboutFilesImg VARCHAR(512) NULL,
  aboutFilesNote TEXT NULL,
  companies JSON NULL,
  contactIntro TEXT NULL,
  legalPrivacy TEXT NULL,
  legalTerms TEXT NULL,
  legalDisclaimer TEXT NULL,
  navHidden JSON NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS enquiries (
  id VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  asked TEXT NOT NULL,
  how VARCHAR(64) NOT NULL,
  stage ENUM('New', 'Called', 'Visit', 'Deal Done') NOT NULL DEFAULT 'New',
  next VARCHAR(255) NOT NULL DEFAULT '',
  date VARCHAR(10) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_enquiries_date (date),
  KEY idx_enquiries_stage (stage)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash TEXT NULL,
  name VARCHAR(255) NOT NULL,
  role ENUM('Full access', 'Staff', 'View only') NOT NULL DEFAULT 'View only',
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Office login sessions (Phase 3, used from Phase 4). One row per
-- login; the session id is the value of the anngan_session cookie.
-- Sessions are looked up by id and must not be past expiry. No
-- session rows exist yet; Phase 4 creates them on office login.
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
