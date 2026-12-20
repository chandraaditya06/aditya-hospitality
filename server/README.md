# MySQL backend for Aditya bookings

1. Install Node.js (nodejs.org) and MySQL Server + Workbench.
2. Workbench: open `schema.sql`, run it (lightning icon). Creates `aditya_hospitality.bookings`.
3. Create an app user (run in Workbench, change the password):
   CREATE USER 'aditya_app'@'localhost' IDENTIFIED BY 'change_me';
   GRANT SELECT, INSERT, UPDATE ON aditya_hospitality.* TO 'aditya_app'@'localhost';
4. In this folder: copy `.env.example` to `.env`, fill in DB_PASSWORD.
5. `npm install` then `npm start` (API on http://localhost:3000).
6. In `../script.js` set `const API_URL = 'http://localhost:3000';`
7. Book a room on the site, then in Workbench: `SELECT * FROM bookings;`

To accept bookings from the public internet, host this server on Render/Railway/VPS with a
cloud MySQL (e.g. Aiven, PlanetScale-compatible) and set API_URL to that https address.
