/**
 * Aditya Hospitality – saves bookings into this Google Sheet.
 * Setup: see README. Paste this into Extensions → Apps Script of your Sheet.
 */
const SHEET_NAME = 'Bookings';
const NOTIFY_EMAIL = '';   // optional: your email to get an alert for each booking

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.website) return out({ ok: true });            // honeypot: bots fill this
    if (!d.name || !d.email || !d.in || !d.out) return out({ ok: false, error: 'missing fields' });

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(['Time', 'Reference', 'Name', 'Email', 'Check-in', 'Check-out', 'Room', 'Guests', 'Total (INR)', 'Status']);
      sh.setFrozenRows(1);
    }
    // Spreadsheet formula injection guard: prefix risky cells with an apostrophe
    const safe = v => /^[=+\-@]/.test(String(v)) ? "'" + v : String(v).slice(0, 200);
    sh.appendRow([new Date(), safe(d.ref), safe(d.name), safe(d.email), d.in, d.out,
                  safe(d.room), Number(d.guests) || 1, Number(d.total) || 0, 'New']);

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, 'New booking ' + d.ref,
        d.name + ' booked ' + d.room + '\n' + d.in + ' → ' + d.out + '\nGuests: ' + d.guests + '\nTotal: ₹' + d.total);
    }
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
