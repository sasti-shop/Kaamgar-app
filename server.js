const express = require('express');
const cors = require('cors');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASS = "1234";
const DB_FILE = './workers.json';
const CHAT_FILE = './messages.json';

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

function readJSON(file) {
    if (!fs.existsSync(file)) fs.writeFileSync(file, '[]');
    return JSON.parse(fs.readFileSync(file, 'utf8'));
}
function writeJSON(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// Worker Register
app.post('/api/register', (req, res) => {
    const { name, category, area, phone, rate, utr } = req.body;
    const workers = readJSON(DB_FILE);
    const newWorker = { id: Date.now(), name, category, area, phone, rate, utr: utr || '', is_featured: 0 };
    workers.push(newWorker);
    writeJSON(DB_FILE, workers);
    res.json({ success: true, id: newWorker.id });
});

// Get Workers
app.get('/api/workers', (req, res) => {
    const { category, area } = req.query;
    let workers = readJSON(DB_FILE);
    if (category) workers = workers.filter(w => w.category === category);
    if (area) workers = workers.filter(w => w.area.toLowerCase().includes(area.toLowerCase()));
    workers.sort((a, b) => (b.is_featured - a.is_featured) || (b.id - a.id));
    res.json(workers);
});

// Send Chat Message
app.post('/api/chat/send', (req, res) => {
    const { workerId, sender, text } = req.body;
    if (!workerId || !text) return res.status(400).json({ error: "Missing fields" });
    const msgs = readJSON(CHAT_FILE);
    const newMsg = {
        id: Date.now(),
        workerId: String(workerId),
        sender: sender || 'ग्राहक',
        text: text.trim(),
        time: new Date().toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' })
    };
    msgs.push(newMsg);
    writeJSON(CHAT_FILE, msgs);
    res.json({ success: true, msg: newMsg });
});

// Get Chat Messages for a Worker
app.get('/api/chat/:workerId', (req, res) => {
    const msgs = readJSON(CHAT_FILE).filter(m => m.workerId === String(req.params.workerId));
    res.json(msgs);
});

// Admin Feature
app.post('/api/admin/feature', (req, res) => {
    const { id, status, password } = req.body;
    if (password !== ADMIN_PASS) return res.status(403).json({ error: "गलत पासवर्ड" });
    const workers = readJSON(DB_FILE).map(w => w.id == id ? { ...w, is_featured: status } : w);
    writeJSON(DB_FILE, workers);
    res.json({ success: true });
});

// Admin Delete
app.post('/api/admin/delete', (req, res) => {
    const { id, password } = req.body;
    if (password !== ADMIN_PASS) return res.status(403).json({ error: "गलत पासवर्ड" });
    const workers = readJSON(DB_FILE).filter(w => w.id != id);
    writeJSON(DB_FILE, workers);
    res.json({ success: true });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
