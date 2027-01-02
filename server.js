const express = require('express');
const cors = require('cors');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASS = "1234";
const DB_FILE = './workers.json';
const CHAT_FILE = './messages.json';

app.use(cors());
app.use(express.json({ limit: "5mb" }));
app.use(express.static('public'));

function readJSON(file) {
    if (!fs.existsSync(file)) fs.writeFileSync(file, '[]');
    return JSON.parse(fs.readFileSync(file, 'utf8'));
}
function writeJSON(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

app.post('/api/register', (req, res) => {
    const { name, category, area, phone, rate, plan, utr, aadhaar, photo } = req.body;
    const workers = readJSON(DB_FILE);
    const newWorker = {
        id: Date.now(),
        name, category, area, phone, rate,
        plan: Number(plan) || 49,
        utr: utr || '',
        aadhaar: aadhaar || '',
        photo: photo || '',
        is_featured: 0,
        expires_at: '', exp_ts: 0
    };
    workers.push(newWorker);
    writeJSON(DB_FILE, workers);
    res.json({ success: true, id: newWorker.id });
});

app.get('/api/workers', (req, res) => {
    const { category, area } = req.query;
    let workers = readJSON(DB_FILE);
    let changed = false;
    workers = workers.map(w => {
        if (w.is_featured == 1 && w.exp_ts && Date.now() > w.exp_ts) {
            changed = true;
            return { ...w, is_featured: 0, expires_at: "Expired" };
        }
        return w;
    });
    if (changed) writeJSON(DB_FILE, workers);
    if (category) workers = workers.filter(w => w.category === category);
    if (area) workers = workers.filter(w => w.area.toLowerCase().includes(area.toLowerCase()));
    workers.sort((a, b) => (b.is_featured - a.is_featured) || (b.id - a.id));
    res.json(workers);
});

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

app.get('/api/chat/:workerId', (req, res) => {
    res.json(readJSON(CHAT_FILE).filter(m => m.workerId === String(req.params.workerId)));
});

app.post('/api/admin/feature', (req, res) => {
    const { id, status, password } = req.body;
    if (password !== ADMIN_PASS) return res.status(403).json({ error: "गलत पासवर्ड" });
    const workers = readJSON(DB_FILE).map(w => {
        if (w.id == id) {
            let exp = '';
            if (status == 1) {
                const months = w.plan == 150 ? 3 : (w.plan == 100 ? 2 : 1);
                const d = new Date();
                d.setMonth(d.getMonth() + months);
                exp = d.toLocaleDateString('hi-IN');
            }
            const expTs = status == 1 ? Date.now() + (months * 30 * 24 * 60 * 60 * 1000) : 0;
            return { ...w, is_featured: status, expires_at: exp, exp_ts: expTs };
        }
        return w;
    });
    writeJSON(DB_FILE, workers);
    res.json({ success: true });
});

app.post('/api/admin/delete', (req, res) => {
    const { id, password } = req.body;
    if (password !== ADMIN_PASS) return res.status(403).json({ error: "गलत पासवर्ड" });
    writeJSON(DB_FILE, readJSON(DB_FILE).filter(w => w.id != id));
    res.json({ success: true });
});


const CUST_FILE = "./customers.json";
app.post("/api/customer/login", (req, res) => {
    const { name, phone, area, otp } = req.body;
    if (!otpStore[phone] || otpStore[phone].otp !== String(otp) || Date.now() > otpStore[phone].exp) return res.status(400).json({ error: "गलत या एक्सपायर OTP!" });
    delete otpStore[phone];
    if (!name || !phone || phone.length < 10) return res.status(400).json({ error: "सही नाम और 10-अंकों का नंबर डालें" });
    let custs = readJSON(CUST_FILE);
    let user = custs.find(c => c.phone === phone);
    if (!user) {
        user = { id: Date.now(), name, phone, area: area || "", joined: new Date().toLocaleDateString("hi-IN") };
        custs.push(user);
        writeJSON(CUST_FILE, custs);
    }
    res.json({ success: true, user });
});
app.get("/api/customers", (req, res) => res.json(readJSON(CUST_FILE)));


const JOB_FILE = "./jobs.json";
app.post("/api/jobs", (req, res) => {
    const { title, category, area, budget, phone, customerName, utr } = req.body;
    if (!title || !phone || !area) return res.status(400).json({ error: "पूरी जानकारी भरें" });
    const jobs = readJSON(JOB_FILE);
    const newJob = {
        id: Date.now(),
        title, category: category || "मज़दूर", area, budget: budget || "तय करें",
        phone, customerName: customerName || "ग्राहक", utr: utr || "", is_urgent: 0,
        date: new Date().toLocaleDateString("hi-IN")
    };
    jobs.unshift(newJob);
    writeJSON(JOB_FILE, jobs);
    res.json({ success: true, job: newJob });
});
app.get("/api/jobs", (req, res) => {
    const jobs = readJSON(JOB_FILE).sort((a, b) => (b.is_urgent - a.is_urgent) || (b.id - a.id));
    res.json(jobs);
});
app.post("/api/admin/job-urgent", (req, res) => {
    const { id, status, password } = req.body;
    if (password !== ADMIN_PASS) return res.status(403).json({ error: "गलत पासवर्ड" });
    writeJSON(JOB_FILE, readJSON(JOB_FILE).map(j => j.id == id ? { ...j, is_urgent: status } : j));
    res.json({ success: true });
});
app.post("/api/admin/job-delete", (req, res) => {
    const { id, password } = req.body;
    if (password !== ADMIN_PASS) return res.status(403).json({ error: "गलत पासवर्ड" });
    writeJSON(JOB_FILE, readJSON(JOB_FILE).filter(j => j.id != id));
    res.json({ success: true });
});


app.post("/api/worker/edit", async (req, res) => {
    const { id, phone, name, category, area, rate, aadhaar, password } = req.body;
    let workers = await readDB("workers");
    const idx = workers.findIndex(w => w.id == id);
    if (idx === -1) return res.status(404).json({ error: "कारीगर नहीं मिला" });
    if (password !== ADMIN_PASS && workers[idx].phone !== phone) {
        return res.status(403).json({ error: "केवल रजिस्टर्ड मोबाइल नंबर या Admin ही एडिट कर सकता है" });
    }
    workers[idx] = {
        ...workers[idx],
        name: name || workers[idx].name,
        category: category || workers[idx].category,
        area: area || workers[idx].area,
        phone: phone || workers[idx].phone,
        rate: rate || workers[idx].rate,
        aadhaar: aadhaar !== undefined ? aadhaar : workers[idx].aadhaar
    };
    await writeDB("workers", workers);
    res.json({ success: true });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
