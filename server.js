const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const app = express();
app.use(cors());
const PORT = 3000;

app.use(express.json());
app.use(express.static('public'));

const db = new sqlite3.Database('./kaamgar.db');

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS workers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT,
        category TEXT,
        area TEXT,
        phone TEXT,
        rate INTEGER,
        is_featured INTEGER DEFAULT 0
    )`);
});

app.post('/api/register', (req, res) => {
    const { name, category, area, phone, rate } = req.body;
    db.run(`INSERT INTO workers (name, category, area, phone, rate) VALUES (?, ?, ?, ?, ?)`,
        [name, category, area, phone, rate], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, id: this.lastID });
        });
});

app.get('/api/workers', (req, res) => {
    const { category, area } = req.query;
    let query = "SELECT * FROM workers WHERE 1=1";
    let params = [];
    if (category) { query += " AND category = ?"; params.push(category); }
    if (area) { query += " AND area LIKE ?"; params.push(`%${area}%`); }
    query += " ORDER BY is_featured DESC, id DESC";

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
