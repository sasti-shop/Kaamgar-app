const express = require('express');
const cors = require('cors');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASS = "1234";
const DB_FILE = './workers.json';

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

function readDB() {
    if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, '[]');
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}
function writeDB(data) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

app.post('/api/register', (req, res) => {
    const { name, category, area, phone, rate, utr } = req.body;
    const workers = readDB();
    const newWorker = { id: Date.now(), name, category, area, phone, rate, utr: utr || '', is_featured: 0 };
    workers.push(newWorker);
    writeDB(workers);
    res.json({ success: true, id: newWorker.id });
});

app.get('/api/workers', (req, res) => {
    const { category, area } = req.query;
    let workers = readDB();
    if (category) workers = workers.filter(w => w.category === category);
    if (area) workers = workers.filter(w => w.area.toLowerCase().includes(area.toLowerCase()));
    workers.sort((a, b) => (b.is_featured - a.is_featured) || (b.id - a.id));
    res.json(workers);
});

app.post('/api/admin/feature', (req, res) => {
    const { id, status, password } = req.body;
    if (password !== ADMIN_PASS) return res.status(403).json({ error: "गलत पासवर्ड" });
    const workers = readDB().map(w => w.id == id ? { ...w, is_featured: status } : w);
    writeDB(workers);
    res.json({ success: true });
});

app.post('/api/admin/delete', (req, res) => {
    const { id, password } = req.body;
    if (password !== ADMIN_PASS) return res.status(403).json({ error: "गलत पासवर्ड" });
    const workers = readDB().filter(w => w.id != id);
    writeDB(workers);
    res.json({ success: true });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
