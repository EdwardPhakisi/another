const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const db = new Database('salon.db');

// Change this to your preferred owner password
const ADMIN_PASSWORD = 'admin123';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

db.exec(`
  CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    service TEXT NOT NULL,
    date TEXT NOT NULL,
    time TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    UNIQUE(date, time)
  )
`);

// Middleware to verify admin password
function requireAdmin(req, res, next) {
  const password = req.headers['x-admin-password'];
  if (password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Unauthorized: Incorrect admin password.' });
  }
  next();
}

// PUBLIC: Only returns date and time so customers know what is unavailable (no personal info)
app.get('/api/booked-slots', (req, res) => {
  const { date } = req.query;
  if (!date) return res.json([]);
  const stmt = db.prepare('SELECT time FROM bookings WHERE date = ?');
  const slots = stmt.all(date).map(row => row.time);
  res.json(slots);
});

// PUBLIC: Customers submit a new booking
app.post('/api/bookings', (req, res) => {
  const { service, date, time, name, phone } = req.body;

  if (!service || !date || !time || !name || !phone) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  // Ensure phone number is strictly 10 digits
  if (!/^\d{10}$/.test(phone)) {
    return res.status(400).json({ error: 'Phone number must be exactly 10 digits.' });
  }

  try {
    const stmt = db.prepare(
      'INSERT INTO bookings (service, date, time, name, phone) VALUES (?, ?, ?, ?, ?)'
    );
    const result = stmt.run(service, date, time, name, phone);
    
    res.status(201).json({
      id: result.lastInsertRowid,
      service,
      date,
      time,
      name,
      phone
    });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'This time slot was just booked by someone else.' });
    }
    res.status(500).json({ error: 'Database error.' });
  }
});

// ADMIN ONLY: Fetch full booking details (names, phones, services)
app.get('/api/bookings', requireAdmin, (req, res) => {
  const stmt = db.prepare('SELECT * FROM bookings ORDER BY date ASC, time ASC');
  res.json(stmt.all());
});

// ADMIN ONLY: Delete/cancel a booking by ID
app.delete('/api/bookings/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const stmt = db.prepare('DELETE FROM bookings WHERE id = ?');
  const result = stmt.run(id);

  if (result.changes === 0) {
    return res.status(404).json({ error: 'Booking not found.' });
  }
  res.json({ message: 'Booking cancelled successfully.' });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Salon server running at http://localhost:${PORT}`);
});