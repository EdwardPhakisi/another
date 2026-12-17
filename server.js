const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const db = new Database('salon.db');

// Middleware to parse JSON bodies and serve static frontend files
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Create the bookings table if it doesn't exist yet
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

// GET: Fetch all bookings
app.get('/api/bookings', (req, res) => {
  const stmt = db.prepare('SELECT * FROM bookings ORDER BY date ASC, time ASC');
  const bookings = stmt.all();
  res.json(bookings);
});

// POST: Save a new booking
app.post('/api/bookings', (req, res) => {
  const { service, date, time, name, phone } = req.body;

  if (!service || !date || !time || !name || !phone) {
    return res.status(400).json({ error: 'All fields are required.' });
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
    // Handles double-booking attempts due to UNIQUE(date, time)
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'This time slot was just booked by someone else.' });
    }
    res.status(500).json({ error: 'Database error.' });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Salon server running at http://localhost:${PORT}`);
});