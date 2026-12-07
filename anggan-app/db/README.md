# Anngan MySQL database

Migration Phase 1: schema only. This folder holds the MySQL schema that
mirrors the 8 Firestore collections used by the site. No data is moved
here and no application code changes in this phase.

## Database name

The MySQL database name will be set when the new database is created in
cPanel. It is not fixed yet, so no database name is written in
`schema.sql`.

## Applying the schema

From the command line (replace `<user>` and `<database>` with the real
cPanel values):

```
mysql -u <user> -p <database> < schema.sql
```

Or in cPanel: open phpMyAdmin, select the database, use Import, and
upload `schema.sql`.

The file uses `CREATE TABLE IF NOT EXISTS`, so it is safe to run more
than once.

## Expected row counts after import

After the seed data is imported, the tables should hold:

- listings: 12
- projects: 5
- blogs: 23
- agencies: 13 (lib/seed.ts lists agency-1 to agency-13)
- services: 9
- settings: 1 (single row, id `office`)
- enquiries: 0 (the seed starts empty; enquiries arrive from the website form)
- users: 2 (ceo@anngan.com and seo@anngan.com)
