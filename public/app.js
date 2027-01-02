const API_URL = "https://" + "kaamgar-app" + ".onrender.com";
let currentChatId = null, chatInterval = null, cachedWorkers = [], workerPhotoBase64 = "";

function switchTab(t){
  ["find","jobs","join","help"].forEach(x=>{
    const el = document.getElementById("tab-"+x), nv = document.getElementById("nav-"+x);
    if(el) el.style.display = (x===t) ? "block" : "none";
    if(nv) nv.classList.toggle("active", x===t);
  });
}

function updateUpi(){
  const p = document.getElementById("w-plan").value, b = document.getElementById("upi-btn");
  b.href = "upi://pay?pa=nitinkuma7877@ybl&pn=KaamgarApp&am=" + p + "&cu=INR";
  b.innerText = "💳 ₹" + p + " UPI पेमेंट करें";
}

function compressPhoto(input){
  const file = input.files[0]; if(!file) return;
  const reader = new FileReader();
  reader.onload = function(e){
    const img = new Image();
    img.onload = function(){
      const canvas = document.createElement("canvas");
      canvas.width = 200; canvas.height = 200;
      canvas.getContext("2d").drawImage(img, 0, 0, 200, 200);
      workerPhotoBase64 = canvas.toDataURL("image/jpeg", 0.7);
      document.getElementById("photo-preview").src = workerPhotoBase64;
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

async function sendLoginOtp(){
  const btn = document.getElementById("send-otp-btn");
  const name = document.getElementById("c-name").value.trim(), phone = document.getElementById("c-phone").value.trim();
  if(!name || phone.length < 10) return alert("नाम और 10-अंकों का नंबर डालें!");
  btn.disabled = true; btn.innerText = "⏳ OTP भेजा जा रहा है...";
  try {
    const res = await fetch(API_URL + "/api/send-otp", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({ phone }) });
    const data = await res.json();
    if(data.success){
      alert("📩 आपका OTP: " + data.demoOtp);
      document.getElementById("otp-verify-area").style.display = "block";
      btn.innerText = "🔄 दोबारा OTP भेजें";
    } else { alert("❌ " + (data.error || "सर्वर एरर")); btn.innerText = "📩 OTP भेजें"; }
  } catch(e) { alert("⚠️ सर्वर जाग रहा है, 5 सेकंड बाद फिर दबाएं!"); btn.innerText = "📩 OTP भेजें"; }
  btn.disabled = false;
}

async function customerLogin(){
  const name = document.getElementById("c-name").value.trim(), phone = document.getElementById("c-phone").value.trim();
  const area = document.getElementById("c-area").value.trim(), otp = document.getElementById("c-otp").value.trim();
  if(!otp) return alert("6-अंकों का OTP डालें!");
  const res = await fetch(API_URL + "/api/customer/login", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({ name, phone, area, otp }) });
  const data = await res.json();
  if(data.success){ localStorage.setItem("kaamgar_customer", JSON.stringify(data.user)); checkCustAuth(); }
  else alert("❌ " + (data.error || "गलत OTP!"));
}

function customerLogout(){ localStorage.removeItem("kaamgar_customer"); checkCustAuth(); }
function checkCustAuth(){
  const u = JSON.parse(localStorage.getItem("kaamgar_customer") || "null");
  if(u){
    document.getElementById("cust-login-box").style.display = "none";
    document.getElementById("find-protected").style.display = "block";
    document.getElementById("logged-cust-name").innerText = u.name;
    localStorage.setItem("kaamgar_chat_name", u.name);
    loadWorkers();
  } else {
    document.getElementById("cust-login-box").style.display = "block";
    document.getElementById("find-protected").style.display = "none";
  }
}
async function registerWorker(){
  const d = {
    name: document.getElementById("w-name").value.trim(), category: document.getElementById("w-cat").value,
    area: document.getElementById("w-area").value.trim(), phone: document.getElementById("w-phone").value.trim(),
    aadhaar: document.getElementById("w-aadhaar").value.trim(), rate: document.getElementById("w-rate").value.trim(),
    plan: document.getElementById("w-plan").value, utr: document.getElementById("w-utr").value.trim(), photo: workerPhotoBase64
  };
  if(!d.name || d.phone.length < 10) return alert("नाम और 10-अंकों का मोबाइल नंबर डालें!");
  await fetch(API_URL + "/api/register", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(d) });
  alert("✅ रजिस्ट्रेशन सफल!"); switchTab("find"); loadWorkers();
}

async function loadWorkers(){
  const cat = document.getElementById("search-cat").value, area = document.getElementById("search-area").value;
  const res = await fetch(API_URL + "/api/workers?category=" + encodeURIComponent(cat) + "&area=" + encodeURIComponent(area));
  const list = await res.json(); cachedWorkers = list;
  document.getElementById("workers-list").innerHTML = list.length ? list.map(w => `
    <div class="card ${w.is_featured?"featured":""}">
      ${w.is_featured?'<span class="badge">⭐ VERIFIED TOP</span><br>':''}
      <div style="display:flex;align-items:center;gap:10px">
        <img src="${w.photo || 'https://flaticon.com'}" style="width:52px;height:52px;border-radius:50%;object-fit:cover;border:2px solid #2563eb">
        <div><strong style="font-size:17px">${w.name}</strong> (${w.category})<br>📍 ${w.area} ${w.aadhaar && w.aadhaar.length>=12 ? "| 🪪 आधार लिंक" : ""}<br>💰 ₹${w.rate || "तय करें"}/दिन</div>
      </div>
      <div class="action-row">
        <a href="tel:${w.phone}" class="btn-call">📞 कॉल</a>
        <button class="btn-chat" onclick="openChat('${w.id}','${w.name.replace(/'/g,"")}')">💬 चैट</button>
        <button style="background:#f59e0b;color:#000;border:none;padding:10px;border-radius:8px;font-weight:bold" onclick="editWorkerPrompt('${w.id}')">✏️</button>
      </div>
    </div>`).join("") : '<div class="card">कोई कामगार नहीं मिला</div>';
}

function editWorkerPrompt(id){
  const w = cachedWorkers.find(x => x.id == id); if(!w) return;
  document.getElementById("ed-id").value = w.id; document.getElementById("ed-phone").value = "";
  document.getElementById("ed-name").value = w.name; document.getElementById("ed-cat").value = w.category;
  document.getElementById("ed-area").value = w.area; document.getElementById("ed-rate").value = w.rate;
  document.getElementById("edit-modal").style.display = "flex";
}

async function saveWorkerEdit(){
  const d = { id: document.getElementById("ed-id").value, phone: document.getElementById("ed-phone").value.trim(), name: document.getElementById("ed-name").value.trim(), category: document.getElementById("ed-cat").value.trim(), area: document.getElementById("ed-area").value.trim(), rate: document.getElementById("ed-rate").value.trim() };
  if(!d.phone) return alert("रजिस्टर्ड मोबाइल नंबर डालें!");
  const res = await fetch(API_URL + "/api/worker/edit", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(d) });
  if(res.ok){ alert("✅ अपडेट हो गया!"); document.getElementById("edit-modal").style.display = "none"; loadWorkers(); }
  else alert("❌ गलत नंबर!");
}
async function postJob(){
  const u = JSON.parse(localStorage.getItem("kaamgar_customer") || "null");
  const d = { title: document.getElementById("j-title").value.trim(), category: document.getElementById("j-cat").value, area: document.getElementById("j-area").value.trim(), budget: document.getElementById("j-budget").value.trim(), phone: document.getElementById("j-phone").value.trim() || (u ? u.phone : ""), customerName: u ? u.name : "ग्राहक", utr: document.getElementById("j-utr").value.trim() };
  if(!d.title || !d.area || d.phone.length < 10) return alert("पूरी जानकारी भरें!");
  await fetch(API_URL + "/api/jobs", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(d) });
  alert("✅ काम पोस्ट हो गया!"); document.getElementById("j-title").value = ""; loadJobs();
}

async function loadJobs(){
  const res = await fetch(API_URL + "/api/jobs"), jobs = await res.json();
  document.getElementById("jobs-list").innerHTML = jobs.length ? jobs.map(j => `
    <div class="card ${j.is_urgent?"featured":""}" style="border-left:4px solid ${j.is_urgent?"#dc2626":"#0d9488"}">
      ${j.is_urgent?'<span class="badge" style="background:#dc2626;color:#fff">🚨 URGENT WORK</span><br>':''}
      <span class="badge" style="background:#ccfbf1;color:#0f766e">🛠️ ${j.category} चाहिए</span> <small style="float:right">${j.date}</small>
      <div style="font-size:16px;font-weight:bold;margin:4px 0">${j.title}</div>
      <div style="font-size:13px;color:#475569">👤 ${j.customerName} | 📍 ${j.area} | 💰 ${j.budget}</div>
      <div class="action-row"><a href="tel:${j.phone}" class="btn-call">📞 कॉल</a><button class="btn-chat" onclick="openChat('job_${j.id}','${j.customerName.replace(/'/g,"")}')">💬 चैट</button></div>
    </div>`).join("") : '<div class="card">अभी कोई काम पोस्ट नहीं हुआ है।</div>';
}

function openChat(id, name){ currentChatId = id; document.getElementById("chat-title").innerText = name; document.getElementById("chat-modal").style.display = "flex"; loadMessages(); chatInterval = setInterval(loadMessages, 3000); }
function closeChat(){ document.getElementById("chat-modal").style.display = "none"; clearInterval(chatInterval); }
async function loadMessages(){
  if(!currentChatId) return;
  const res = await fetch(API_URL + "/api/chat/" + currentChatId), msgs = await res.json(), box = document.getElementById("chat-messages"), me = document.getElementById("chat-sender").value.trim() || "ग्राहक";
  box.innerHTML = msgs.length ? msgs.map(m => `<div class="msg-bubble ${m.sender===me?"msg-me":"msg-other"}"><strong>${m.sender}:</strong> ${m.text} <small>(${m.time})</small></div>`).join("") : "मैसेज लिखकर बात शुरू करें!";
}
async function sendMessage(){
  const inp = document.getElementById("chat-input"), txt = inp.value.trim(), me = document.getElementById("chat-sender").value.trim() || "ग्राहक";
  if(!txt) return; inp.value = "";
  await fetch(API_URL + "/api/chat/send", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify({ workerId: currentChatId, sender: me, text: txt }) });
  loadMessages();
}

fetch(API_URL+"/api/ad").then(r=>r.json()).then(d=>{document.getElementById("ad-txt").innerText=d.text;document.getElementById("ad-call").href="tel:"+d.phone;}).catch(()=>{});
loadJobs();
checkCustAuth();
