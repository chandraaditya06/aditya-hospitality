require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const allowed = (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
app.use(cors({ origin: (o, cb) => (!o || allowed.includes(o)) ? cb(null, true) : cb(new Error('Origin not allowed')) }));
app.use(express.json({ limit: '10kb' }));

const pool = mysql.createPool({
  host: process.env.DB_HOST, port: +process.env.DB_PORT || 3306,
  user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME, waitForConnections: true, connectionLimit: 10
});

const ROOM_MAX = { 'Studio Room': 2, 'Twin Room': 2, 'Deluxe King': 3, 'Deluxe Terrace': 3, 'Junior Suite': 4, 'Aditya Suite': 6 };
const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s));

app.post('/api/bookings', async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true });                    // honeypot
  const name = String(b.name || '').trim().slice(0, 120);
  const email = String(b.email || '').trim().slice(0, 190);
  const ref = String(b.ref || '').slice(0, 12);
  const guests = Math.floor(+b.guests);
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^[A-Z0-9]{4,12}$/.test(ref))
    return res.status(400).json({ ok: false, error: 'Invalid name, email or reference' });
  if (!isDate(b.in) || !isDate(b.out) || b.out <= b.in)
    return res.status(400).json({ ok: false, error: 'Invalid dates' });
  if (!ROOM_MAX[b.room] || !(guests >= 1 && guests <= ROOM_MAX[b.room]))
    return res.status(400).json({ ok: false, error: 'Invalid room or guests' });
  try {
    // Parameterised query: safe against SQL injection
    await pool.execute(
      `INSERT INTO bookings (ref, name, email, check_in, check_out, room, guests, total_inr)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [ref, name, email, b.in, b.out, b.room, guests, Math.max(0, +b.total || 0)]
    );
    res.json({ ok: true });
  } catch (e) {
    console.error(e.code || e.message);
    res.status(e.code === 'ER_DUP_ENTRY' ? 409 : 500).json({ ok: false, error: 'Could not save booking' });
  }
});

// Optional read endpoint, protected by ADMIN_KEY header (Workbench is the normal way to view)
app.get('/api/bookings', async (req, res) => {
  if (!process.env.ADMIN_KEY || req.get('x-admin-key') !== process.env.ADMIN_KEY)
    return res.status(401).json({ ok: false });
  const [rows] = await pool.query('SELECT * FROM bookings ORDER BY created_at DESC LIMIT 500');
  res.json({ ok: true, rows });
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.listen(process.env.PORT || 3000, () => console.log('API running on port ' + (process.env.PORT || 3000)));
