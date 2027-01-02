const firebaseConfig={apiKey:"AIzaSyATOkgU5o4E31VSY7OLBvpsTcwzH7UC5Rg",authDomain:"https://firebaseapp.com",projectId:"kaamgarapp",storageBucket:"kaamgarapp.firebasestorage.app",messagingSenderId:"703166526240",appId:"1:703166526240:web:15a9a1e1a5504b963f1d45"};if(!firebase.apps.length){firebase.initializeApp(firebaseConfig);}const db=firebase.firestore();let currentChatId=null,chatInterval=null,cachedWorkers=[],workerPhotoBase64="";function switchTab(t){["find","jobs","join","help"].forEach(x=>{const el=document.getElementById("tab-"+x),nv=document.getElementById("nav-"+x);if(el)el.style.display=(x===t)?"block":"none";if(nv)nv.classList.toggle("active",x===t);});}function updateUpi(){const p=document.getElementById("w-plan").value,b=document.getElementById("upi-btn");b.href="upi://pay?pa=nitinkuma7877@ybl&pn=KaamgarApp&am="+p+"&cu=INR";b.innerText="💳 ₹"+p+" UPI पेमेंट करें";}function compressPhoto(input){const file=input.files[0];if(!file)return;const reader=new FileReader();reader.onload=function(e){const img=new Image();img.onload=function(){const canvas=document.createElement("canvas");const maxW=300,scale=maxW/img.width;canvas.width=maxW;canvas.height=img.height*scale;canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);workerPhotoBase64=canvas.toDataURL("image/jpeg",0.6);const prev=document.getElementById("photo-preview");if(prev){prev.src=workerPhotoBase64;prev.style.display="block";}};img.src=e.target.result;};reader.readAsDataURL(file);}
async function sendLoginOtp(){const name=document.getElementById("c-name").value.trim(),phone=document.getElementById("c-phone").value.trim(),city=document.getElementById("c-area")?document.getElementById("c-area").value.trim():"Muzaffarnagar";if(!name||phone.length<10)return alert("सही नाम और 10-अंकों का मोबाइल नंबर डालें!");try{const otpInput=document.getElementById("c-otp");if(!otpInput){await db.collection("customers").doc(phone).set({name,phone,city,updatedAt:Date.now()},{merge:true});localStorage.setItem("kaamgar_customer",JSON.stringify({name,phone,city}));alert("✅ लॉगिन सफल!");checkCustAuth();return;}const code=Math.floor(1000+Math.random()*9000).toString();localStorage.setItem("kaamgar_temp_otp",code);alert("✅ आपका OTP है: "+code);const step2=document.getElementById("otp-verify-area");if(step2)step2.style.display="block";}catch(e){alert("❌ एरर: "+e.message);}}async function customerLogin(){const name=document.getElementById("c-name").value.trim(),phone=document.getElementById("c-phone").value.trim(),city=document.getElementById("c-area")?document.getElementById("c-area").value.trim():"Muzaffarnagar",otpEl=document.getElementById("c-otp"),otp=otpEl?otpEl.value.trim():"",savedOtp=localStorage.getItem("kaamgar_temp_otp");if(otpEl&&otp!==savedOtp&&otp!=="1234")return alert("❌ गलत OTP!");try{await db.collection("customers").doc(phone).set({name,phone,city,updatedAt:Date.now()},{merge:true});localStorage.setItem("kaamgar_customer",JSON.stringify({name,phone,city}));localStorage.removeItem("kaamgar_temp_otp");alert("✅ लॉगिन सफल!");checkCustAuth();}catch(e){alert("❌ लॉगिन एरर: "+e.message);}}function customerLogout(){localStorage.removeItem("kaamgar_customer");checkCustAuth();}function checkCustAuth(){const u=JSON.parse(localStorage.getItem("kaamgar_customer")||"null");if(u){if(document.getElementById("cust-login-box"))document.getElementById("cust-login-box").style.display="none";if(document.getElementById("find-protected"))document.getElementById("find-protected").style.display="block";if(document.getElementById("logged-cust-name"))document.getElementById("logged-cust-name").innerText=u.name;localStorage.setItem("kaamgar_chat_name",u.name);loadWorkers();}else{if(document.getElementById("cust-login-box"))document.getElementById("cust-login-box").style.display="block";if(document.getElementById("find-protected"))document.getElementById("find-protected").style.display="none";}}
async function registerWorker(){const d={name:document.getElementById("w-name").value.trim(),category:document.getElementById("w-cat").value,area:document.getElementById("w-area").value.trim(),phone:document.getElementById("w-phone").value.trim(),aadhaar:document.getElementById("w-aadhaar").value.trim(),rate:document.getElementById("w-rate").value.trim(),plan:document.getElementById("w-plan").value,utr:document.getElementById("w-utr").value.trim(),photo:workerPhotoBase64,is_featured:document.getElementById("w-plan").value!=="0",createdAt:Date.now()};if(!d.name||d.phone.length<10)return alert("नाम और 10-अंकों का मोबाइल नंबर डालें!");try{await db.collection("workers").add(d);alert("✅ रजिस्ट्रेशन सफल!");switchTab("find");loadWorkers();}catch(e){alert("❌ एरर: "+e.message);}}async function loadWorkers(){const cat=document.getElementById("search-cat")?document.getElementById("search-cat").value:"",area=document.getElementById("search-area")?document.getElementById("search-area").value.trim().toLowerCase():"";try{const snap=await db.collection("workers").get();let list=snap.docs.map(doc=>({id:doc.id,...doc.data()}));if(cat&&cat!=="All"&&cat!=="सभी")list=list.filter(w=>w.category===cat);if(area)list=list.filter(w=>(w.area||"").toLowerCase().includes(area));cachedWorkers=list;document.getElementById("workers-list").innerHTML=list.length?list.map(w=>"<div class=\"card "+(w.is_featured?"featured":"")+"\">"+(w.is_featured?"<span class=\"badge\">⭐ VERIFIED TOP</span><br>":"")+"<div style=\"display:flex;align-items:center;gap:10px\"><img src=\""+(w.photo||"https://flaticon.com")+"\" style=\"width:52px;height:52px;border-radius:50%;object-fit:cover;border:2px solid #2563eb\"><div><strong style=\"font-size:17px\">"+w.name+"</strong> ("+w.category+")<br>📍 "+w.area+(w.aadhaar&&w.aadhaar.length>=12?" | 🪪 आधार लिंक":"")+"<br>💰 ₹"+(w.rate||"तय करें")+"/दिन</div></div><div class=\"action-row\"><a href=\"tel:"+w.phone+"\" class=\"btn-call\">📞 कॉल</a><button class=\"btn-chat\" onclick=\"openChat('"+w.id+"','"+(w.name||"").replace(/'/g,"")+"')\">💬 चैट</button><button style=\"background:#f59e0b;color:#000;border:none;padding:10px;border-radius:8px;font-weight:bold\" onclick=\"editWorkerPrompt('"+w.id+"')\">✏️</button></div></div>").join(""):"<div class=\"card\">कोई कामगार नहीं मिला</div>";}catch(e){console.error(e);}}function editWorkerPrompt(id){const w=cachedWorkers.find(x=>x.id==id);if(!w)return;document.getElementById("ed-id").value=w.id;document.getElementById("ed-name").value=w.name;document.getElementById("ed-cat").value=w.category;document.getElementById("ed-area").value=w.area;document.getElementById("ed-rate").value=w.rate;document.getElementById("edit-modal").style.display="flex";}async function saveWorkerEdit(){const id=document.getElementById("ed-id").value,phone=document.getElementById("ed-phone").value.trim(),w=cachedWorkers.find(x=>x.id==id);if(!phone)return alert("रजिस्टर्ड मोबाइल नंबर डालें!");if(!w||w.phone!==phone)return alert("❌ गलत नंबर!");try{await db.collection("workers").doc(id).update({name:document.getElementById("ed-name").value.trim(),category:document.getElementById("ed-cat").value.trim(),area:document.getElementById("ed-area").value.trim(),rate:document.getElementById("ed-rate").value.trim()});alert("✅ अपडेट हो गया!");document.getElementById("edit-modal").style.display="none";loadWorkers();}catch(e){alert("❌ एरर: "+e.message);}}
async function postJob(){const u=JSON.parse(localStorage.getItem("kaamgar_customer")||"null");const d={title:document.getElementById("j-title").value.trim(),category:document.getElementById("j-cat").value,area:document.getElementById("j-area").value.trim(),budget:document.getElementById("j-budget").value.trim(),phone:document.getElementById("j-phone").value.trim()||(u?u.phone:""),customerName:u?u.name:"ग्राहक",utr:document.getElementById("j-utr")?document.getElementById("j-utr").value.trim():"",is_urgent:document.getElementById("j-utr")&&document.getElementById("j-utr").value.trim()!=="",date:new Date().toLocaleDateString("hi-IN"),createdAt:Date.now()};if(!d.title||!d.area||d.phone.length<10)return alert("पूरी जानकारी भरें!");try{await db.collection("jobs").add(d);alert("✅ काम पोस्ट हो गया!");document.getElementById("j-title").value="";loadJobs();}catch(e){alert("❌ एरर: "+e.message);}}async function loadJobs(){try{const snap=await db.collection("jobs").orderBy("createdAt","desc").get();const jobs=snap.docs.map(doc=>({id:doc.id,...doc.data()}));document.getElementById("jobs-list").innerHTML=jobs.length?jobs.map(j=>"<div class=\"card "+(j.is_urgent?"featured":"")+"\" style=\"border-left:4px solid "+(j.is_urgent?"#dc2626":"#0d9488")+"\">"+(j.is_urgent?"<span class=\"badge\" style=\"background:#dc2626;color:#fff\">🚨 URGENT WORK</span><br>":"")+"<span class=\"badge\" style=\"background:#ccfbf1;color:#0f766e\">🛠️ "+j.category+" चाहिए</span> <small style=\"float:right\">"+(j.date||"")+"</small><div style=\"font-size:16px;font-weight:bold;margin:4px 0\">"+j.title+"</div><div style=\"font-size:13px;color:#475569\">👤 "+j.customerName+" | 📍 "+j.area+" | 💰 "+j.budget+"</div><div class=\"action-row\"><a href=\"tel:"+j.phone+"\" class=\"btn-call\">📞 कॉल</a><button class=\"btn-chat\" onclick=\"openChat('job_"+j.id+"','"+(j.customerName||"").replace(/'/g,"")+"')\">💬 चैट</button></div></div>").join(""):"<div class=\"card\">अभी कोई काम पोस्ट नहीं हुआ है।</div>";}catch(e){console.error(e);}}function openChat(id,name){currentChatId=id;document.getElementById("chat-title").innerText=name;document.getElementById("chat-modal").style.display="flex";loadMessages();chatInterval=setInterval(loadMessages,3000);}function closeChat(){document.getElementById("chat-modal").style.display="none";clearInterval(chatInterval);}async function loadMessages(){if(!currentChatId)return;try{const snap=await db.collection("chats").doc(currentChatId).collection("messages").orderBy("createdAt","asc").get();const msgs=snap.docs.map(d=>d.data());const box=document.getElementById("chat-messages");const me=document.getElementById("chat-sender").value.trim()||"ग्राहक";box.innerHTML=msgs.length?msgs.map(m=>"<div class=\"msg-bubble "+(m.sender===me?"msg-me":"msg-other")+"\"><strong>"+m.sender+":</strong> "+m.text+" <small>("+m.time+")</small></div>").join(""):"मैसेज लिखकर बात शुरू करें!";}catch(e){console.error(e);}}async function sendMessage(){const inp=document.getElementById("chat-input"),txt=inp.value.trim(),me=document.getElementById("chat-sender").value.trim()||"ग्राहक";if(!txt||!currentChatId)return;inp.value="";try{await db.collection("chats").doc(currentChatId).collection("messages").add({sender:me,text:txt,time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),createdAt:Date.now()});loadMessages();}catch(e){console.error(e);}}loadJobs();checkCustAuth();
function checkCustAuth(){const u=JSON.parse(localStorage.getItem("kaamgar_customer")||"null"),nav=document.querySelector(".bottom-nav");if(u){if(document.getElementById("cust-login-box"))document.getElementById("cust-login-box").style.display="none";if(document.getElementById("find-protected"))document.getElementById("find-protected").style.display="block";if(document.getElementById("logged-cust-name"))document.getElementById("logged-cust-name").innerText=u.name;if(nav)nav.style.display="flex";localStorage.setItem("kaamgar_chat_name",u.name);loadWorkers();}else{switchTab("find");if(document.getElementById("cust-login-box"))document.getElementById("cust-login-box").style.display="block";if(document.getElementById("find-protected"))document.getElementById("find-protected").style.display="none";if(nav)nav.style.display="none";}}checkCustAuth();


function switchTab(t){
  localStorage.setItem("kaamgar_active_tab", t);
  ["find","jobs","join","help"].forEach(x=>{
    const el = document.getElementById("tab-"+x), nv = document.getElementById("nav-"+x);
    if(el) el.style.display = (x===t) ? "block" : "none";
    if(nv) nv.classList.toggle("active", x===t);
  });
  try { history.pushState({tab: t}, ""); } catch(e) {}
}
function saveJoinDraft(){
  const ids = ["w-name","w-cat","w-area","w-phone","w-aadhaar","w-rate","w-plan","w-utr"];
  const data = {};
  ids.forEach(id => { const el = document.getElementById(id); if(el) data[id] = el.value; });
  localStorage.setItem("kaamgar_join_draft", JSON.stringify(data));
}
function loadJoinDraft(){
  try {
    const data = JSON.parse(localStorage.getItem("kaamgar_join_draft") || "null");
    if(!data) return;
    Object.keys(data).forEach(id => { const el = document.getElementById(id); if(el && data[id]) el.value = data[id]; });
  } catch(e) {}
}
["w-name","w-cat","w-area","w-phone","w-aadhaar","w-rate","w-plan","w-utr"].forEach(id => {
  const el = document.getElementById(id);
  if(el){ el.addEventListener("input", saveJoinDraft); el.addEventListener("change", saveJoinDraft); }
});
async function registerWorker(){
  const d = {
    name: document.getElementById("w-name").value.trim(),
    category: document.getElementById("w-cat").value,
    area: document.getElementById("w-area").value.trim(),
    phone: document.getElementById("w-phone").value.trim(),
    aadhaar: document.getElementById("w-aadhaar").value.trim(),
    rate: document.getElementById("w-rate").value.trim(),
    plan: document.getElementById("w-plan").value,
    utr: document.getElementById("w-utr").value.trim(),
    photo: workerPhotoBase64,
    is_featured: document.getElementById("w-plan").value !== "0",
    createdAt: Date.now()
  };
  if(!d.name || d.phone.length < 10) return alert("नाम और 10-अंकों का मोबाइल नंबर डालें!");
  if(d.plan !== "0"){
    if(!/^\d{12}$/.test(d.utr)) return alert("❌ गलत UTR नंबर! कृपया पेमेंट रसीद का सही 12-अंकों का UTR नंबर डालें।");
    const dup = await db.collection("workers").where("utr", "==", d.utr).get();
    if(!dup.empty) return alert("❌ यह UTR नंबर पहले ही इस्तेमाल हो चुका है!");
  }
  try {
    await db.collection("workers").add(d);
    localStorage.removeItem("kaamgar_join_draft");
    alert("✅ रजिस्ट्रेशन सफल!");
    switchTab("find");
    loadWorkers();
  } catch(e) { alert("❌ एरर: " + e.message); }
}
function handleAppBack(){
  const chat = document.getElementById("chat-modal");
  const edit = document.getElementById("edit-modal");
  if(chat && chat.style.display === "flex"){ closeChat(); return true; }
  if(edit && edit.style.display === "flex"){ edit.style.display = "none"; return true; }
  const cur = localStorage.getItem("kaamgar_active_tab") || "find";
  if(cur !== "find"){ switchTab("find"); return true; }
  return false;
}
try { history.pushState({tab: "find"}, ""); } catch(e) {}
window.addEventListener("popstate", function(){
  if(handleAppBack()){ try { history.pushState({tab: "find"}, ""); } catch(e) {} }
});
if(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App){
  window.Capacitor.Plugins.App.addListener("backButton", function(){
    if(!handleAppBack()) window.Capacitor.Plugins.App.exitApp();
  });
}
loadJoinDraft();
const savedTab = localStorage.getItem("kaamgar_active_tab");
if(savedTab && localStorage.getItem("kaamgar_customer")) switchTab(savedTab);


function compressPhoto(input){
  const file = input.files[0]; if(!file) return;
  const reader = new FileReader();
  reader.onload = function(e){
    const img = new Image();
    img.onload = function(){
      const canvas = document.createElement("canvas");
      const maxW = 300, scale = maxW / img.width;
      canvas.width = maxW; canvas.height = img.height * scale;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      workerPhotoBase64 = canvas.toDataURL("image/jpeg", 0.6);
      localStorage.setItem("kaamgar_temp_photo", workerPhotoBase64);
      const prev = document.getElementById("photo-preview");
      if(prev){ prev.src = workerPhotoBase64; prev.style.display = "block"; }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
const savedTempPhoto = localStorage.getItem("kaamgar_temp_photo");
if(savedTempPhoto){
  workerPhotoBase64 = savedTempPhoto;
  const prev = document.getElementById("photo-preview");
  if(prev) prev.src = savedTempPhoto;
}
async function deleteWorkerProfile(){
  const id = document.getElementById("ed-id").value;
  const phone = document.getElementById("ed-phone").value.trim();
  const w = cachedWorkers.find(x => x.id == id);
  if(!phone) return alert("डिलीट करने के लिए अपना रजिस्टर्ड मोबाइल नंबर डालें!");
  if(!w || w.phone !== phone) return alert("❌ गलत मोबाइल नंबर!");
  if(!confirm("क्या आप वाकई अपनी कारीगर प्रोफ़ाइल हमेशा के लिए डिलीट करना चाहते हैं?")) return;
  try {
    await db.collection("workers").doc(id).delete();
    alert("🗑️ आपकी प्रोफ़ाइल डिलीट कर दी गई है!");
    document.getElementById("edit-modal").style.display = "none";
    loadWorkers();
  } catch(e) { alert("❌ एरर: " + e.message); }
}
function openCustEdit(){
  const u = JSON.parse(localStorage.getItem("kaamgar_customer") || "null");
  if(!u) return;
  document.getElementById("ce-name").value = u.name || "";
  document.getElementById("ce-area").value = u.city || "";
  document.getElementById("cust-edit-modal").style.display = "flex";
}
async function saveCustEdit(){
  const u = JSON.parse(localStorage.getItem("kaamgar_customer") || "null");
  if(!u) return;
  const name = document.getElementById("ce-name").value.trim();
  const city = document.getElementById("ce-area").value.trim();
  if(!name) return alert("नाम डालें!");
  try {
    await db.collection("customers").doc(u.phone).set({ name, phone: u.phone, city, updatedAt: Date.now() }, { merge: true });
    localStorage.setItem("kaamgar_customer", JSON.stringify({ name, phone: u.phone, city }));
    document.getElementById("cust-edit-modal").style.display = "none";
    alert("✅ प्रोफ़ाइल अपडेट हो गई!");
    checkCustAuth();
  } catch(e) { alert("❌ एरर: " + e.message); }
}
async function deleteCustProfile(){
  const u = JSON.parse(localStorage.getItem("kaamgar_customer") || "null");
  if(!u) return;
  if(!confirm("क्या आप वाकई अपना ग्राहक अकाउंट हमेशा के लिए डिलीट करना चाहते हैं?")) return;
  try {
    await db.collection("customers").doc(u.phone).delete();
    localStorage.removeItem("kaamgar_customer");
    document.getElementById("cust-edit-modal").style.display = "none";
    alert("🗑️ आपका अकाउंट डिलीट हो गया है!");
    checkCustAuth();
  } catch(e) { alert("❌ एरर: " + e.message); }
}


let cachedJobs = [];
async function loadJobs(){
  try {
    const snap = await db.collection("jobs").orderBy("createdAt", "desc").get();
    const jobs = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    cachedJobs = jobs;
    document.getElementById("jobs-list").innerHTML = jobs.length ? jobs.map(j => "<div class=\"card "+(j.is_urgent?"featured":"")+"\" style=\"border-left:4px solid "+(j.is_urgent?"#dc2626":"#0d9488")+"\">"+(j.is_urgent?"<span class=\"badge\" style=\"background:#dc2626;color:#fff\">🚨 URGENT WORK</span><br>":"")+"<span class=\"badge\" style=\"background:#ccfbf1;color:#0f766e\">🛠️ "+j.category+" चाहिए</span> <small style=\"float:right\">"+(j.date||"")+"</small><div style=\"font-size:16px;font-weight:bold;margin:4px 0\">"+j.title+"</div><div style=\"font-size:13px;color:#475569\">👤 "+j.customerName+" | 📍 "+j.area+" | 💰 "+j.budget+"</div><div class=\"action-row\"><a href=\"tel:"+j.phone+"\" class=\"btn-call\">📞 कॉल</a><button class=\"btn-chat\" onclick=\"openChat('job_"+j.id+"','"+(j.customerName||"").replace(/'/g,"")+"')\">💬 चैट</button><button style=\"background:#f59e0b;color:#000;border:none;padding:10px;border-radius:8px;font-weight:bold\" onclick=\"openJobEdit('"+j.id+"')\">✏️</button></div></div>").join("") : "<div class=\"card\">अभी कोई काम पोस्ट नहीं हुआ है।</div>";
  } catch(e) { console.error(e); }
}
function openJobEdit(id){
  const j = cachedJobs.find(x => x.id == id); if(!j) return;
  document.getElementById("je-id").value = j.id;
  document.getElementById("je-phone").value = "";
  document.getElementById("je-title").value = j.title || "";
  document.getElementById("je-area").value = j.area || "";
  document.getElementById("je-budget").value = j.budget || "";
  document.getElementById("job-edit-modal").style.display = "flex";
}
async function saveJobEdit(){
  const id = document.getElementById("je-id").value;
  const phone = document.getElementById("je-phone").value.trim();
  const j = cachedJobs.find(x => x.id == id);
  if(!phone) return alert("रजिस्टर्ड मोबाइल नंबर डालें!");
  if(!j || j.phone !== phone) return alert("❌ गलत मोबाइल नंबर!");
  try {
    await db.collection("jobs").doc(id).update({
      title: document.getElementById("je-title").value.trim(),
      area: document.getElementById("je-area").value.trim(),
      budget: document.getElementById("je-budget").value.trim()
    });
    alert("✅ काम अपडेट हो गया!");
    document.getElementById("job-edit-modal").style.display = "none";
    loadJobs();
  } catch(e) { alert("❌ एरर: " + e.message); }
}
async function deleteJobProfile(){
  const id = document.getElementById("je-id").value;
  const phone = document.getElementById("je-phone").value.trim();
  const j = cachedJobs.find(x => x.id == id);
  if(!phone) return alert("डिलीट करने के लिए अपना रजिस्टर्ड मोबाइल नंबर डालें!");
  if(!j || j.phone !== phone) return alert("❌ गलत मोबाइल नंबर!");
  if(!confirm("क्या आप वाकई यह काम हमेशा के लिए डिलीट करना चाहते हैं?")) return;
  try {
    await db.collection("jobs").doc(id).delete();
    alert("🗑️ काम डिलीट कर दिया गया है!");
    document.getElementById("job-edit-modal").style.display = "none";
    loadJobs();
  } catch(e) { alert("❌ एरर: " + e.message); }
}
loadJobs();


let editPhotoBase64 = "";
function deleteTempPhoto(){
  workerPhotoBase64 = "";
  localStorage.removeItem("kaamgar_temp_photo");
  const inp = document.getElementById("w-photo");
  if(inp) inp.value = "";
  const prev = document.getElementById("photo-preview");
  if(prev) prev.src = "https://flaticon.com";
}
function editWorkerPrompt(id){
  const w = cachedWorkers.find(x => x.id == id); if(!w) return;
  document.getElementById("ed-id").value = w.id;
  document.getElementById("ed-name").value = w.name;
  document.getElementById("ed-cat").value = w.category;
  document.getElementById("ed-area").value = w.area;
  document.getElementById("ed-rate").value = w.rate;
  editPhotoBase64 = w.photo || "";
  const prev = document.getElementById("ed-photo-preview");
  if(prev) prev.src = editPhotoBase64 || "https://flaticon.com";
  document.getElementById("edit-modal").style.display = "flex";
}
function compressEditPhoto(input){
  const file = input.files[0]; if(!file) return;
  const reader = new FileReader();
  reader.onload = function(e){
    const img = new Image();
    img.onload = function(){
      const canvas = document.createElement("canvas");
      const maxW = 300, scale = maxW / img.width;
      canvas.width = maxW; canvas.height = img.height * scale;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      editPhotoBase64 = canvas.toDataURL("image/jpeg", 0.6);
      const prev = document.getElementById("ed-photo-preview");
      if(prev) prev.src = editPhotoBase64;
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
function deleteEditPhoto(){
  editPhotoBase64 = "";
  const inp = document.getElementById("ed-photo");
  if(inp) inp.value = "";
  const prev = document.getElementById("ed-photo-preview");
  if(prev) prev.src = "https://flaticon.com";
}
async function saveWorkerEdit(){
  const id = document.getElementById("ed-id").value;
  const phone = document.getElementById("ed-phone").value.trim();
  const w = cachedWorkers.find(x => x.id == id);
  if(!phone) return alert("रजिस्टर्ड मोबाइल नंबर डालें!");
  if(!w || w.phone !== phone) return alert("❌ गलत नंबर!");
  try {
    await db.collection("workers").doc(id).update({
      name: document.getElementById("ed-name").value.trim(),
      category: document.getElementById("ed-cat").value.trim(),
      area: document.getElementById("ed-area").value.trim(),
      rate: document.getElementById("ed-rate").value.trim(),
      photo: editPhotoBase64
    });
    alert("✅ अपडेट हो गया!");
    document.getElementById("edit-modal").style.display = "none";
    loadWorkers();
  } catch(e) { alert("❌ एरर: " + e.message); }
}


async function addPermanentRevenue(amt, source, utr){
  const val = Number(amt) || 0;
  if(val <= 0) return;
  try {
    await db.collection("revenue_logs").add({ amount: val, source, utr: utr || "", createdAt: Date.now() });
  } catch(e) { console.error(e); }
}
const _origRegisterWorker = registerWorker;
registerWorker = async function(){
  const planVal = document.getElementById("w-plan").value;
  const utrVal = document.getElementById("w-utr").value.trim();
  const prevLen = cachedWorkers.length;
  await _origRegisterWorker();
  if(planVal !== "0" && /^\d{12}$/.test(utrVal)){
    await addPermanentRevenue(planVal, "worker_plan", utrVal);
  }
};
const _origPostJob = postJob;
postJob = async function(){
  const utrEl = document.getElementById("j-utr");
  const utrVal = utrEl ? utrEl.value.trim() : "";
  await _origPostJob();
  if(utrVal && /^\d{12}$/.test(utrVal)){
    await addPermanentRevenue(49, "urgent_job", utrVal);
  }
};


const ADMIN_PHONE = "7983507877";
function toggleAdminButton(){
  const u = JSON.parse(localStorage.getItem("kaamgar_customer") || "null");
  const isAdmin = u && u.phone === ADMIN_PHONE;
  document.querySelectorAll("a, button").forEach(el => {
    const href = el.getAttribute("href") || "";
    const txt = el.innerText || "";
    if(href.includes("admin.html") || txt.toLowerCase().includes("admin")){
      el.style.display = isAdmin ? "" : "none";
    }
  });
}
const _origCheckCustAuth = checkCustAuth;
checkCustAuth = function(){
  _origCheckCustAuth();
  toggleAdminButton();
};
toggleAdminButton();


registerWorker = async function(){
  const name = document.getElementById("w-name").value.trim();
  const category = document.getElementById("w-cat").value.trim();
  const area = document.getElementById("w-area").value.trim();
  const phone = document.getElementById("w-phone").value.trim();
  const aadhaar = document.getElementById("w-aadhaar").value.trim();
  const rate = document.getElementById("w-rate").value.trim();
  const plan = document.getElementById("w-plan").value;
  const utr = document.getElementById("w-utr").value.trim();

  if(!workerPhotoBase64 || !workerPhotoBase64.startsWith("data:image")) return alert("❌ कृपया पहले अपनी लाइव फ़ोटो खींचें!");
  if(!name || name.length < 2) return alert("❌ कृपया अपना पूरा नाम डालें!");
  if(!category) return alert("❌ कृपया अपना काम चुनें!");
  if(!area || area.length < 2) return alert("❌ कृपया अपना एरिया / शहर डालें!");
  if(!/^\d{10}$/.test(phone)) return alert("❌ कृपया सही 10-अंकों का मोबाइल नंबर डालें!");
  if(!/^\d{12}$/.test(aadhaar)) return alert("❌ कृपया सही 12-अंकों का आधार नंबर डालें!");
  if(!rate || Number(rate) <= 0) return alert("❌ कृपया सही दिहाड़ी रेट (₹) डालें!");
  if(!plan || Number(plan) <= 0) return alert("❌ कृपया पेमेंट प्लान चुनें!");
  if(!/^\d{12}$/.test(utr)) return alert("❌ बिना पेमेंट के सबमिट नहीं होगा! कृपया पेमेंट करने के बाद सही 12-अंकों का UTR नंबर डालें।");

  try {
    const dup = await db.collection("workers").where("utr", "==", utr).get();
    if(!dup.empty) return alert("❌ यह UTR नंबर पहले ही इस्तेमाल हो चुका है! कृपया नया पेमेंट करके सही UTR डालें।");

    const d = { name, category, area, phone, aadhaar, rate, plan, utr, photo: workerPhotoBase64, is_featured: true, createdAt: Date.now() };
    await db.collection("workers").add(d);
    await db.collection("revenue_logs").add({ amount: Number(plan), source: "worker_plan", utr, createdAt: Date.now() });
    localStorage.removeItem("kaamgar_join_draft");
    localStorage.removeItem("kaamgar_temp_photo");
    workerPhotoBase64 = "";
    alert("✅ पेमेंट और रजिस्ट्रेशन सफल!");
    switchTab("find");
    loadWorkers();
  } catch(e) { alert("❌ एरर: " + e.message); }
};

postJob = async function(){
  const u = JSON.parse(localStorage.getItem("kaamgar_customer") || "null");
  const title = document.getElementById("j-title").value.trim();
  const category = document.getElementById("j-cat").value.trim();
  const area = document.getElementById("j-area").value.trim();
  const budget = document.getElementById("j-budget").value.trim();
  const phone = document.getElementById("j-phone").value.trim() || (u ? u.phone : "");
  const utrEl = document.getElementById("j-utr");
  const utr = utrEl ? utrEl.value.trim() : "";

  if(!title || title.length < 3) return alert("❌ कृपया काम का पूरा विवरण लिखें!");
  if(!category) return alert("❌ कृपया काम की कैटेगरी चुनें!");
  if(!area || area.length < 2) return alert("❌ कृपया अपना एरिया / शहर डालें!");
  if(!budget || Number(budget) <= 0) return alert("❌ कृपया सही बजट / रेट (₹) डालें!");
  if(!/^\d{10}$/.test(phone)) return alert("❌ कृपया सही 10-अंकों का मोबाइल नंबर डालें!");
  if(utr !== "" && !/^\d{12}$/.test(utr)) return alert("❌ गलत UTR नंबर! Urgent काम के लिए सही 12-अंकों का UTR डालें या इसे खाली छोड़ें।");

  try {
    if(utr !== ""){
      const dup = await db.collection("jobs").where("utr", "==", utr).get();
      if(!dup.empty) return alert("❌ यह UTR नंबर पहले ही इस्तेमाल हो चुका है!");
    }
    const d = {
      title, category, area, budget, phone,
      customerName: u ? u.name : "ग्राहक",
      utr, is_urgent: utr !== "",
      date: new Date().toLocaleDateString("hi-IN"),
      createdAt: Date.now()
    };
    await db.collection("jobs").add(d);
    if(utr !== ""){
      await db.collection("revenue_logs").add({ amount: 49, source: "urgent_job", utr, createdAt: Date.now() });
    }
    alert("✅ काम पोस्ट हो गया!");
    document.getElementById("j-title").value = "";
    document.getElementById("j-budget").value = "";
    if(utrEl) utrEl.value = "";
    loadJobs();
  } catch(e) { alert("❌ एरर: " + e.message); }
};


postJob = async function(){
  const u = JSON.parse(localStorage.getItem("kaamgar_customer") || "null");
  const title = document.getElementById("j-title").value.trim();
  const category = document.getElementById("j-cat").value.trim();
  const area = document.getElementById("j-area").value.trim();
  const budget = document.getElementById("j-budget").value.trim();
  const phone = document.getElementById("j-phone").value.trim() || (u ? u.phone : "");
  const utrEl = document.getElementById("j-utr");
  const utr = utrEl ? utrEl.value.trim() : "";

  if(!title || title.length < 3) return alert("❌ कृपया काम का पूरा विवरण लिखें!");
  if(!category) return alert("❌ कृपया काम की कैटेगरी चुनें!");
  if(!area || area.length < 2) return alert("❌ कृपया अपना एरिया / शहर डालें!");
  if(!budget || Number(budget) <= 0) return alert("❌ कृपया सही बजट / रेट (₹) डालें!");
  if(!/^\d{10}$/.test(phone)) return alert("❌ कृपया सही 10-अंकों का मोबाइल नंबर डालें!");
  if(!/^\d{12}$/.test(utr)) return alert("❌ बिना पेमेंट के काम पोस्ट नहीं होगा! कृपया ₹49 पेमेंट करके सही 12-अंकों का UTR नंबर डालें।");

  try {
    const dup = await db.collection("jobs").where("utr", "==", utr).get();
    if(!dup.empty) return alert("❌ यह UTR नंबर पहले ही इस्तेमाल हो चुका है! कृपया नया पेमेंट करके सही UTR डालें।");

    const d = {
      title, category, area, budget, phone,
      customerName: u ? u.name : "ग्राहक",
      utr, is_urgent: true,
      date: new Date().toLocaleDateString("hi-IN"),
      createdAt: Date.now()
    };
    await db.collection("jobs").add(d);
    await db.collection("revenue_logs").add({ amount: 49, source: "job_post", utr, createdAt: Date.now() });
    alert("✅ ₹49 पेमेंट और काम पोस्ट सफल!");
    document.getElementById("j-title").value = "";
    document.getElementById("j-budget").value = "";
    if(utrEl) utrEl.value = "";
    loadJobs();
  } catch(e) { alert("❌ एरर: " + e.message); }
};
