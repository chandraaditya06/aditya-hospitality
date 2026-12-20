# Aditya – Hospitality Management
Swiss-style responsive hotel website (HTML, CSS, JS) that saves bookings to Google Sheets.

## See bookings in Google Sheets
1. Create a new Google Sheet (sheets.new). Name it "Aditya Bookings".
2. Extensions → Apps Script. Delete the sample code and paste `apps-script/Code.gs`.
   Optional: put your email in `NOTIFY_EMAIL` to get an alert per booking.
3. Click Deploy → New deployment → type **Web app**.
   Execute as: **Me**. Who has access: **Anyone**. Click Deploy and authorize.
4. Copy the **Web app URL** (ends with `/exec`).
5. In `script.js`, set `const SHEET_URL = 'PASTE_URL_HERE';` and publish the site.
6. Every booking now appears as a new row in the "Bookings" tab. Keep the Sheet private.

After editing Code.gs, use Deploy → Manage deployments → Edit → New version.
