const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || 'password',
  database: process.env.DB_NAME || 'campussync_db',
});

db.connect((err) => {
  if (err) { console.error('❌ DB Connection Failed:', err.sqlMessage); return; }
  console.log('✅ MySQL Connected');
});

// ── AUTH ──────────────────────────────────────────────
app.post('/api/register', (req, res) => {
  const { username, email, password, role } = req.body;
  if (!username || !email || !password || !role)
    return res.status(400).json({ message: 'All fields are required' });

  db.query(
    'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
    [username, email, password, role],
    (err, result) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY')
          return res.status(409).json({ message: 'Email or username already exists' });
        return res.status(500).json({ message: 'Server error', error: err.sqlMessage });
      }
      res.status(201).json({ message: 'Registered successfully', userId: result.insertId });
    }
  );
});

app.post('/api/login', (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password || !role)
    return res.status(400).json({ message: 'All fields are required' });

  db.query(
    'SELECT * FROM users WHERE email = ? AND password = ? AND role = ?',
    [email, password, role],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Server error' });
      if (results.length === 0)
        return res.status(401).json({ message: 'Invalid credentials or wrong role' });

      const user = results[0];
      res.status(200).json({
        message: 'Login successful',
        user: { id: user.id, username: user.username, email: user.email, role: user.role }
      });
    }
  );
});

// ── RESOURCES ─────────────────────────────────────────
app.get('/api/resources', (req, res) => {
  db.query('SELECT * FROM resources ORDER BY name ASC', (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.status(200).json(results);
  });
});

app.post('/api/resources', (req, res) => {
  const { name, type, capacity, location } = req.body;
  if (!name || !type || !capacity)
    return res.status(400).json({ message: 'Name, type, and capacity are required' });

  db.query(
    'INSERT INTO resources (name, type, capacity, location, status) VALUES (?, ?, ?, ?, "Available")',
    [name, type, capacity, location || ''],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Server error', error: err.sqlMessage });
      res.status(201).json({ message: 'Resource added', resourceId: result.insertId });
    }
  );
});

app.put('/api/resources/:id', (req, res) => {
  const { name, type, capacity, location, status } = req.body;
  db.query(
    'UPDATE resources SET name=?, type=?, capacity=?, location=?, status=? WHERE id=?',
    [name, type, capacity, location, status, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ message: 'Server error' });
      res.status(200).json({ message: 'Resource updated' });
    }
  );
});

app.delete('/api/resources/:id', (req, res) => {
  db.query('DELETE FROM resources WHERE id=?', [req.params.id], (err) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.status(200).json({ message: 'Resource deleted' });
  });
});

// ── BOOKINGS ──────────────────────────────────────────
app.post('/api/bookings', (req, res) => {
  const { user_id, resource_id, booking_date, start_time, end_time } = req.body;
  if (!user_id || !resource_id || !booking_date || !start_time || !end_time)
    return res.status(400).json({ message: 'All booking fields are required' });

  // ✅ FIX: conflict checks only ACTIVE (Pending/Approved) bookings
  const conflictSql = `
    SELECT id FROM bookings
    WHERE resource_id = ?
      AND booking_date = ?
      AND status IN ('Pending','Approved')
      AND start_time < ?
      AND end_time   > ?
  `;
  db.query(conflictSql, [resource_id, booking_date, end_time, start_time], (err, conflicts) => {
    if (err) return res.status(500).json({ message: 'Server error during conflict check' });
    if (conflicts.length > 0)
      return res.status(409).json({ message: 'This time slot is already booked. Please choose another time.' });

    db.query(
      `INSERT INTO bookings (user_id, resource_id, booking_date, start_time, end_time, status)
       VALUES (?, ?, ?, ?, ?, 'Pending')`,
      [user_id, resource_id, booking_date, start_time, end_time],
      (err, result) => {
        if (err) return res.status(500).json({ message: 'Server error', error: err.sqlMessage });
        // ✅ FIX: do NOT mark resource Occupied here — only mark on Approve
        console.log('✅ Booking created (Pending):', result.insertId);
        res.status(201).json({
          message: 'Booking request submitted! Awaiting faculty approval.',
          bookingId: result.insertId
        });
      }
    );
  });
});

// IMPORTANT: specific routes BEFORE :id param routes
app.get('/api/bookings/pending', (req, res) => {
  const sql = `
    SELECT b.id, b.booking_date, b.start_time, b.end_time, b.status,
           u.username, u.email, u.role AS user_role,
           r.name AS resource_name, r.type AS resource_type, r.location
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    JOIN resources r ON b.resource_id = r.id
    WHERE b.status = 'Pending'
    ORDER BY b.booking_date ASC, b.start_time ASC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.status(200).json(results);
  });
});

app.get('/api/bookings/all', (req, res) => {
  const sql = `
    SELECT b.id, b.booking_date, b.start_time, b.end_time, b.status, b.rejection_reason,
           u.username, u.email, u.role AS user_role,
           r.name AS resource_name, r.type AS resource_type, r.location
    FROM bookings b
    JOIN users u ON b.user_id = u.id
    JOIN resources r ON b.resource_id = r.id
    ORDER BY b.booking_date DESC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.status(200).json(results);
  });
});

app.get('/api/bookings/user/:userId', (req, res) => {
  const sql = `
    SELECT b.id, b.booking_date, b.start_time, b.end_time, b.status, b.rejection_reason,
           r.name AS resource_name, r.type AS resource_type, r.location
    FROM bookings b
    JOIN resources r ON b.resource_id = r.id
    WHERE b.user_id = ?
    ORDER BY b.booking_date DESC, b.start_time DESC
  `;
  db.query(sql, [req.params.userId], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    res.status(200).json(results);
  });
});

app.put('/api/bookings/:id/cancel', (req, res) => {
  const { user_id } = req.body;
  db.query(
    'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
    [req.params.id, user_id],
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Server error' });
      if (results.length === 0) return res.status(404).json({ message: 'Booking not found' });

      const booking = results[0];
      // ✅ FIX: robust date parsing whether MySQL returns Date object or string
      let dateStr;
      if (booking.booking_date instanceof Date) {
        dateStr = booking.booking_date.toISOString().split('T')[0];
      } else {
        dateStr = String(booking.booking_date).split('T')[0];
      }

      const bookingDateTime = new Date(`${dateStr}T${booking.start_time}`);
      const now = new Date();
      const diffMins = (bookingDateTime - now) / 60000;

      if (diffMins < 30)
        return res.status(400).json({ message: 'Cannot cancel within 30 minutes of start time' });

      db.query(
        "UPDATE bookings SET status='Cancelled', cancelled_at=NOW() WHERE id=?",
        [req.params.id],
        (err) => {
          if (err) return res.status(500).json({ message: 'Server error' });
          // Only free resource if it was Approved (Occupied), not Pending
          db.query(
            `UPDATE resources SET status='Available'
             WHERE id = ?
               AND NOT EXISTS (
                 SELECT 1 FROM bookings
                 WHERE resource_id = ?
                   AND status = 'Approved'
                   AND id != ?
                   AND (booking_date > CURDATE()
                     OR (booking_date = CURDATE() AND end_time > TIME(NOW())))
               )`,
            [booking.resource_id, booking.resource_id, req.params.id]
          );
          res.status(200).json({ message: 'Booking cancelled successfully' });
        }
      );
    }
  );
});

app.put('/api/bookings/:id/approve', (req, res) => {
  // First get the booking to know which resource
  db.query('SELECT * FROM bookings WHERE id = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Server error' });
    if (results.length === 0) return res.status(404).json({ message: 'Booking not found' });

    const booking = results[0];
    db.query(
      "UPDATE bookings SET status='Approved' WHERE id=?",
      [req.params.id],
      (err) => {
        if (err) return res.status(500).json({ message: 'Server error' });
        // ✅ FIX: Only NOW mark resource Occupied (on Approve, not on create)
        db.query("UPDATE resources SET status='Occupied' WHERE id=?", [booking.resource_id]);
        res.status(200).json({ message: 'Booking approved' });
      }
    );
  });
});

app.put('/api/bookings/:id/reject', (req, res) => {
  const { reason } = req.body;
  db.query(
    "UPDATE bookings SET status='Rejected', rejection_reason=? WHERE id=?",
    [reason || 'No reason provided', req.params.id],
    (err) => {
      if (err) return res.status(500).json({ message: 'Server error' });
      // Resource stays Available since Pending never made it Occupied
      res.status(200).json({ message: 'Booking rejected' });
    }
  );
});

// ── ANALYTICS ─────────────────────────────────────────
app.get('/api/analytics/summary', (req, res) => {
  const queries = {
    totalUsers:     'SELECT COUNT(*) as count FROM users',
    totalResources: 'SELECT COUNT(*) as count FROM resources',
    totalBookings:  'SELECT COUNT(*) as count FROM bookings',
    pendingBookings:"SELECT COUNT(*) as count FROM bookings WHERE status='Pending'",
    approvedToday:  "SELECT COUNT(*) as count FROM bookings WHERE status='Approved' AND booking_date=CURDATE()",
  };
  const results = {};
  const keys = Object.keys(queries);
  let completed = 0;
  keys.forEach((key) => {
    db.query(queries[key], (err, rows) => {
      if (!err) results[key] = rows[0].count;
      if (++completed === keys.length) res.status(200).json(results);
    });
  });
});

app.get('/api/analytics/top-resources', (req, res) => {
  db.query(
    `SELECT r.name, r.type, COUNT(b.id) as booking_count
     FROM bookings b JOIN resources r ON b.resource_id = r.id
     WHERE b.status != 'Cancelled'
     GROUP BY r.id, r.name, r.type
     ORDER BY booking_count DESC LIMIT 5`,
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Server error' });
      res.status(200).json(results);
    }
  );
});

app.get('/api/analytics/bookings-per-day', (req, res) => {
  db.query(
    `SELECT DATE(booking_date) as date, COUNT(*) as count
     FROM bookings
     WHERE booking_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
     GROUP BY DATE(booking_date) ORDER BY date ASC`,
    (err, results) => {
      if (err) return res.status(500).json({ message: 'Server error' });
      res.status(200).json(results);
    }
  );
});

// ── AUTO-CLEANUP ───────────────────────────────────────
setInterval(() => {
  const now = new Date();
  const currentTime = now.toTimeString().split(' ')[0];
  const currentDate = now.toISOString().split('T')[0];

  // Mark past Approved bookings as Completed
  db.query(
    `UPDATE bookings SET status='Completed'
     WHERE (booking_date < ? OR (booking_date = ? AND end_time <= ?))
       AND status = 'Approved'`,
    [currentDate, currentDate, currentTime]
  );

  // ✅ FIX: Only free resources that have no remaining Approved (Occupied) bookings
  db.query(
    `UPDATE resources SET status='Available'
     WHERE id NOT IN (
       SELECT DISTINCT resource_id FROM bookings
       WHERE status = 'Approved'
         AND (booking_date > CURDATE()
           OR (booking_date = CURDATE() AND end_time > ?))
     )`,
    [currentTime]
  );
}, 60000);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 CampusSync running on port ${PORT}`));