
try {
  const _uAdmRaw = localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user");
  if (_uAdmRaw && JSON.parse(_uAdmRaw)?.role?.toUpperCase() === "ADMIN") {
    document.body.classList.add("v2-role-admin");
  }
} catch (e) {}


(function attachSecureScriptUrlInterceptor() {
  if (window.__v2SecureFetchInstalled) return;
  window.__v2SecureFetchInstalled = true;

  const CLIENT_API_KEY = "DH_BANGOR_2026_SECURE_KEY";
  const baseFetch = window.fetch;

  window.fetch = function(resource, init) {
    try {
      const urlStr = typeof resource === "string" ? resource : (resource && resource.url ? resource.url : "");
      if (urlStr && urlStr.indexOf("macros/s/") !== -1) { if (!window.__v2ScriptUrl) window.__v2ScriptUrl = urlStr.split("?")[0];
        let u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
        if (!u) {
          try {
            const raw = localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user");
            if (raw) u = JSON.parse(raw);
          } catch (e) {}
        }

        const uObj = new URL(urlStr);
        if (!uObj.searchParams.has("key")) uObj.searchParams.set("key", CLIENT_API_KEY);
        if (u) {
          // Role diverifikasi langsung oleh server dari sheet USERS berdasarkan username
          let uDivSend = String(u.divisi || "").trim();
          if (!uDivSend) {
            try {
              const m = JSON.parse(localStorage.getItem("dh_pending_reg_meta") || "null");
              if (m && m.divisi) uDivSend = String(m.divisi).trim();
            } catch (e) {}
          }
          if (uDivSend) uObj.searchParams.set("divisi", uDivSend);
          if (u.username) uObj.searchParams.set("username", String(u.username));
        }

        if (typeof resource === "string") {
          resource = uObj.toString();
        } else {
          resource = new Request(uObj.toString(), resource);
        }
      }
    } catch (err) {}
    const finalU=typeof resource==="string"?resource:(resource&&resource.url?resource.url:"");if(finalU.indexOf("macros/s/")!==-1&&!finalU.includes("username=")&&!finalU.includes("type=")&&(!init||!init.method||init.method.toUpperCase()==="GET")){return Promise.resolve(new Response("[]",{status:200,headers:{"Content-Type":"application/json"}}));}return baseFetch.apply(this, arguments);
  };
})();

window.__v2MyReqScope = "MINE";

(function interceptNewTicketResponse() {
  if (window.__v2FetchTicketIntercepted) return;
  window.__v2FetchTicketIntercepted = true;

  const origFetch = window.fetch;
  window.fetch = async function(...args) {
    const res = await origFetch.apply(this, args);
    try {
      const opts = args[1] || {};
      if (opts.method && String(opts.method).toUpperCase() === "POST" && opts.body) {
        const bodyStr = String(opts.body);
        if (bodyStr.includes("jenis_konten") || bodyStr.includes("brief")) {
          const clone = res.clone();
          clone.json().then(data => {
            const newId = data && (data.ticket_id || data.id || (data.data && data.data.ticket_id));
            if (newId && String(newId).toUpperCase().startsWith("BB-")) {
              window.__v2LatestConfirmedTicketId = String(newId).trim().toUpperCase();
              const valEl = document.getElementById("v2-inline-tid-val");
              if (valEl) valEl.innerText = window.__v2LatestConfirmedTicketId;
              try {
                const key = getV2ScopedStorageKey("dh_my_tickets");
                const saved = JSON.parse(localStorage.getItem(key) || "[]");
                if (!saved.includes(window.__v2LatestConfirmedTicketId)) {
                  saved.push(window.__v2LatestConfirmedTicketId);
                  localStorage.setItem(key, JSON.stringify(saved));
                }
              } catch (e) {}
            }
          }).catch(() => {});
        }
      }
    } catch (e) {}
    return res;
  };
})();


try {
  const _uRaw = localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user");
  if (_uRaw && JSON.parse(_uRaw)?.role?.toUpperCase() === "REQUESTER") {
    document.body.classList.add("v2-role-requester");
  }
} catch (e) {}


function getV2ScopedStorageKey(prefix) {
  let u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
  if (!u) {
    try { u = JSON.parse(localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user") || "null"); } catch (e) {}
  }
  const uname = String((u && u.username) || "guest").trim().toLowerCase();
  return prefix + "_" + uname;
}


window.extractTicketOutputLinks = function(t) {
  if (!t) return [];
  const candidates = [
    t.link_hasil, t.hasil, t.link_design, t.link_desain, t.output_link,
    t.file_hasil, t.preview_link, t.link_preview, t.result, t.gdrive_hasil
  ];
  const urls = [];
  candidates.forEach(val => {
    if (!val) return;
    const found = String(val).match(/https?:\/\/[^\s,]+/g);
    if (found) found.forEach(u => { if (!urls.includes(u)) urls.push(u); });
  });
  return urls;
};


try {
  localStorage.setItem("dh_v2_installed", "1");
  document.cookie = "dh_v2_installed=1; max-age=31536000; path=/; SameSite=Lax";
  document.cookie = "dh_manual_rollback=; max-age=0; path=/";
} catch (e) {}

try { localStorage.setItem("dh_v2_installed", "1"); } catch (e) {}
if (window.location.search.includes("v=")) {
  window.history.replaceState({}, document.title, window.location.pathname);
}
if (!localStorage.getItem("designhub_v2_reset")) { localStorage.removeItem("designhub_tickets_cache"); localStorage.setItem("designhub_v2_reset", "true"); }
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxIliMNUAkW63E-Bb1jdCFm4sbjGivcrzgiacr_5Iz8szgR4kxtsqJM-8_qcP4W49BI/exec";
window.__DH_API_ENDPOINT = SCRIPT_URL;
const DESIGNERS = [
  "ARYA", "ALI", "DIFA", "FAJRI", "FARREL", "YOVAN", "RIZQI", 
  "ADE", "YULIO", "ALL GD", "NANAS", "IPEH", "ORANG", 
  "REYHAN PALSU", "IFA JOGJA", "REYHAN ILLUSTRATOR", 
  "Zahra GD", "Aqshal GD", "Rahma GD"
];

let allTickets = [];

let advDivisiFilter = "ALL", advKontenFilter = "ALL", advPrioFilter = "ALL";
function getTicketDivisi(t) {
  return String(t.divisiPemohon || t.divisi_pemohon || t["Divisi Pemohon"] || t.divisi || t.division || "").trim();
}
function getTicketKonten(t) {
  return String(t.jenisKonten || t.jenis_konten || t["Jenis Konten"] || t.jenis || t.konten || t.kategori || "").trim();
}
function getTicketUrgency(t) {
  return String(t.urgency || t.Urgency || t.prioritas || t.priority || t.urgensi || "").trim().toUpperCase();
}
function isTicketActiveOnly(t) {
  return typeof isTicketInactive === "function" ? !isTicketInactive(t.progress) : true;
}
function toggleAdvFilterPanel() {
  const p = document.getElementById("adv-filter-panel");
  const a = document.getElementById("adv-filter-arrow");
  const btn = a ? a.closest("button") : null;
  if (!p) return;

  const isOpen = p.classList.contains("v2-adv-expanded");
  if (!isOpen) {
    p.classList.remove("hidden");
    requestAnimationFrame(() => p.classList.add("v2-adv-expanded"));
    if (a) a.style.transform = "rotate(180deg)";
    if (btn) btn.setAttribute("data-v2-active", "1");
  } else {
    p.classList.remove("v2-adv-expanded");
    if (a) a.style.transform = "rotate(0deg)";
    if (btn) btn.removeAttribute("data-v2-active");
    setTimeout(() => {
      if (!p.classList.contains("v2-adv-expanded")) p.classList.add("hidden");
    }, 300);
  }
}
function toggleCustomPillMenu(id) {
  ["divisi-menu", "konten-menu"].forEach(m => { if (m !== id) document.getElementById(m)?.classList.add("hidden"); });
  document.getElementById(id)?.classList.toggle("hidden");
}
document.addEventListener("click", (e) => {
  if (!e.target.closest("#divisi-dropdown-wrapper")) document.getElementById("divisi-menu")?.classList.add("hidden");
  if (!e.target.closest("#konten-dropdown-wrapper")) document.getElementById("konten-menu")?.classList.add("hidden");
});
function populateAdvFilterOptions() {
  if (!Array.isArray(allTickets)) return;
  const pool = allTickets.filter(isTicketActiveOnly);
  const fillMenu = (type, keyFn, activeVal, lblId, menuId, allText) => {
    const counts = {};
    pool.forEach(t => { const v = keyFn(t); if (v && v !== "-") counts[v] = (counts[v] || 0) + 1; });
    const lbl = document.getElementById(lblId);
    if (lbl) lbl.innerText = activeVal === "ALL" ? `${allText} (${pool.length})` : `${activeVal} (${counts[activeVal] || 0})`;
    const menu = document.getElementById(menuId);
    if (!menu) return;
    let h = `<button type="button" onclick="selectAdvPill('${type}','ALL')" class="w-full text-left px-3 py-1.5 rounded-xl text-xs ${activeVal === "ALL" ? "bg-indigo-600 text-white font-semibold" : "text-zinc-300 hover:bg-zinc-800"} flex justify-between"><span>${allText}</span><span>${pool.length}</span></button>`;
    Object.keys(counts).sort().forEach(k => {
      const esc = k.replace(/'/g, "\\'");
      h += `<button type="button" onclick="selectAdvPill('${type}','${esc}')" class="w-full text-left px-3 py-1.5 rounded-xl text-xs ${activeVal === k ? "bg-indigo-600 text-white font-semibold" : "text-zinc-300 hover:bg-zinc-800"} flex justify-between gap-2"><span class="truncate">${k}</span><span class="text-zinc-400">${counts[k]}</span></button>`;
    });
    menu.innerHTML = h;
  };
  fillMenu("divisi", getTicketDivisi, advDivisiFilter, "divisi-selected-label", "divisi-menu", "Semua Divisi");
  fillMenu("konten", getTicketKonten, advKontenFilter, "konten-selected-label", "konten-menu", "Semua Jenis Konten");
  let h = 0, m = 0, l = 0;
  pool.forEach(t => {
    const p = getTicketUrgency(t);
    if (p === "HIGH") h++; else if (p === "MEDIUM") m++; else if (p === "LOW") l++;
  });
  if (document.getElementById("count-prio-HIGH")) document.getElementById("count-prio-HIGH").innerText = h;
  if (document.getElementById("count-prio-MEDIUM")) document.getElementById("count-prio-MEDIUM").innerText = m;
  if (document.getElementById("count-prio-LOW")) document.getElementById("count-prio-LOW").innerText = l;
}
function selectAdvPill(type, val) {
  if (type === "divisi") { advDivisiFilter = val; document.getElementById("divisi-menu")?.classList.add("hidden"); }
  if (type === "konten") { advKontenFilter = val; document.getElementById("konten-menu")?.classList.add("hidden"); }
  updateAdvFilterIndicators(); populateAdvFilterOptions();
  if (typeof renderTickets === "function") renderTickets();
}
function togglePrioPill(prio) {
  advPrioFilter = (advPrioFilter === prio) ? "ALL" : prio;
  ["HIGH", "MEDIUM", "LOW"].forEach(p => {
    const b = document.getElementById("prio-btn-" + p);
    if (b) b.className = (advPrioFilter === p)
      ? "bg-zinc-800 border border-indigo-500 text-white px-3.5 py-2 rounded-full text-xs font-semibold transition flex items-center gap-2 shadow-lg"
      : "bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-3.5 py-2 rounded-full text-xs font-medium transition flex items-center gap-2";
  });
  updateAdvFilterIndicators();
  if (typeof renderTickets === "function") renderTickets();
}
function updateAdvFilterIndicators() {
  const active = advDivisiFilter !== "ALL" || advKontenFilter !== "ALL" || advPrioFilter !== "ALL";
  document.getElementById("adv-filter-dot")?.classList.toggle("hidden", !active);
}
function matchesAdvFilters(t) {
  if (advDivisiFilter !== "ALL" && getTicketDivisi(t) !== advDivisiFilter) return false;
  if (advKontenFilter !== "ALL" && getTicketKonten(t) !== advKontenFilter) return false;
  if (advPrioFilter !== "ALL" && getTicketUrgency(t) !== advPrioFilter) return false;
  return true;
}

let activeFilter = "Semua";
let searchQuery = "";
let visibleLimit = 30;
let isRadarOnly = false;



let currentUser = JSON.parse(localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user") || "null");

function applyRolePermissions() {
  const loginScreen = document.getElementById("login-screen");
  if (!currentUser) {
    if (loginScreen) loginScreen.classList.remove("hidden");
    return;
  }
  if (loginScreen) loginScreen.classList.add("hidden");

  document.getElementById("user-name-display").innerText = currentUser.nama;
  document.getElementById("user-role-display").innerText = currentUser.role;

  const initial = (currentUser.nama || "U").charAt(0).toUpperCase();
  document.getElementById("nav-avatar-initial").innerText = initial;
  document.getElementById("menu-avatar-initial").innerText = initial;

  const navImg = document.getElementById("nav-avatar-img");
  const menuImg = document.getElementById("menu-avatar-img");
  if (currentUser.avatar && currentUser.avatar.startsWith("data:image")) {
    navImg.src = currentUser.avatar; navImg.classList.remove("hidden");
    menuImg.src = currentUser.avatar; menuImg.classList.remove("hidden");
    document.getElementById("nav-avatar-initial").classList.add("hidden");
    document.getElementById("menu-avatar-initial").classList.add("hidden");
  } else {
    navImg.classList.add("hidden");
    menuImg.classList.add("hidden");
    document.getElementById("nav-avatar-initial").classList.remove("hidden");
    document.getElementById("menu-avatar-initial").classList.remove("hidden");
  }

  
  const isRequester = currentUser.role === "REQUESTER";
  // Sembunyikan Monthly Report & Insights dari Divisi Requester
  document.getElementById("tab-report").classList.toggle("hidden", isRequester);
  document.getElementById("insights-tab-btn").classList.toggle("hidden", isRequester);
  document.getElementById("insights-drawer").classList.toggle("hidden", isRequester);
    document.getElementById("insights-tab-btn").classList.toggle("hidden", isRequester);
  document.getElementById("insights-drawer").classList.toggle("hidden", isRequester);
  const bcBtn = document.getElementById("broadcast-btn");
  if (bcBtn) bcBtn.classList.toggle("hidden", currentUser.role !== "ADMIN");
  const muBtn = document.getElementById("manage-users-btn");
  if (muBtn) muBtn.classList.toggle("hidden", currentUser.role !== "ADMIN");
    const frBtn = document.getElementById("force-refresh-btn");
  if (frBtn) frBtn.classList.toggle("hidden", currentUser.role !== "ADMIN");

}



function logoutUser() {
  localStorage.removeItem("designhub_user");
  sessionStorage.removeItem("designhub_user");
  currentUser = null;
  location.reload();
}

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = document.getElementById("login-btn");
      btn.disabled = true; btn.innerText = "Memeriksa akun...";
      const username = document.getElementById("login-user").value;
      const password = document.getElementById("login-pass").value;

      try {
        const res = await fetch(SCRIPT_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({ action: "login", username, password })
        });
        const data = await res.json();
        if (data.status === "success") {
          currentUser = data.user;
const remember = document.getElementById("login-remember")?.checked;
if (remember) {
  localStorage.setItem("designhub_user", JSON.stringify(currentUser));
} else {
  sessionStorage.setItem("designhub_user", JSON.stringify(currentUser));
}
          applyRolePermissions();
  if (typeof initRobotGuide === "function") initRobotGuide();
          renderFilters();
          renderTickets();
          showToast("Selamat datang, " + currentUser.nama + "!");
        } else {
          showToast(data.message || "Username atau password salah", "error");
        }
      } catch (err) {
        showToast("Gagal terhubung ke server login.", "error");
      } finally {
        btn.disabled = false; btn.innerText = "Masuk ke Dashboard";
      }
    });
  }
});


function isTicketInactive(progress) {
  const s = (progress || "").toLowerCase().trim();
  return s === "selesai" || s === "done" || s.includes("cancel");
}

function getUrgencyBadgeClass(urg) {
  const u = (urg || "").toLowerCase().trim();
  if (u.includes("high") || u.includes("urgent")) return "bg-rose-500/15 text-rose-400 border border-rose-500/30";
  if (u.includes("medium") || u.includes("sedang")) return "bg-orange-500/15 text-orange-400 border border-orange-500/30";
  if (u.includes("low") || u.includes("rendah")) return "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30";
  return "bg-zinc-800 text-zinc-400";
}

function formatCleanDate(rawDate) {
  if (!rawDate) return "-";
  const str = String(rawDate);
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime()) && str.includes("GMT")) {
    return parsed.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  }
  return str.split(" ")[0];
}

function openBriefModal(ticketId) {
  const t = allTickets.find(item => String(item.ticket_id) === String(ticketId));
  if (!t) return;
  document.getElementById("modal-id").innerText = t.ticket_id;
  document.getElementById("modal-title").innerText = t.divisi + " • " + t.jenis_konten;
  document.getElementById("modal-meta").innerText = "PIC: " + (t.pic || "Belum Di-assign") + " | Deadline: " + formatCleanDate(t.deadline) + " | Pemohon: " + (t.email || "-");
  const urgEl = document.getElementById("modal-urgency");
  urgEl.innerText = t.urgency || "Normal";
  urgEl.className = "text-xs px-2.5 py-0.5 rounded-md " + getUrgencyBadgeClass(t.urgency);
  const sisaEl = document.getElementById("modal-sisa");
  if (t.sisa_hari !== "" && t.sisa_hari !== undefined) {
    sisaEl.classList.remove("hidden");
    sisaEl.innerText = "Sisa " + t.sisa_hari + " Hari";
  } else {
    sisaEl.classList.add("hidden");
  }
  const briefEl = document.getElementById("modal-brief");
  try {
    if (briefEl) {
      let statusBox = document.getElementById("v2-modal-output-status-box");
      if (!statusBox) {
        statusBox = document.createElement("div");
        statusBox.id = "v2-modal-output-status-box";
        statusBox.className = "mb-4 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.12] space-y-2.5";
        briefEl.insertAdjacentElement("beforebegin", statusBox);
      }
      const progTxt = String(t.progress || "Belum Dikerjakan");
      const outLinks = typeof window.extractTicketOutputLinks === "function" ? window.extractTicketOutputLinks(t) : [];
      const isDone = /selesai|done/i.test(progTxt);
      const isRev = /revisi|preview/i.test(progTxt);
      let badgeCls = "bg-amber-500/15 text-amber-300 border-amber-500/35";
      if (isDone) badgeCls = "bg-emerald-500/15 text-emerald-300 border-emerald-500/35";
      else if (isRev) badgeCls = "bg-orange-500/15 text-orange-300 border-orange-500/35";

      const linksHTML = outLinks.length > 0
        ? '<div class="flex flex-wrap gap-2 pt-1">' + outLinks.map((u, idx) => '<a href="' + u + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/45 text-emerald-300 text-xs font-extrabold transition">Buka File Hasil ' + (outLinks.length > 1 ? (idx + 1) : "Desain") + ' ↗</a>').join("") + '</div>'
        : '<div class="text-[11px] text-slate-400">' + (isDone ? 'Status tiket sudah <strong>Selesai</strong>.' : 'File hasil desain akan muncul di sini setelah diunggah desainer.') + '</div>';

      statusBox.innerHTML =
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Status Pengerjaan</span>' +
          '<span class="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ' + badgeCls + '">' + progTxt + '</span>' +
        '</div>' + linksHTML;
    }
  } catch (err) {}
  const rawBrief = String(t.brief || "-");
  const escapedBrief = rawBrief
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  briefEl.innerHTML = escapedBrief.replace(
    /(https?:\/\/[^\s<]+)/g,
    '<a href="$1" target="_blank" rel="noopener noreferrer" class="text-indigo-400 hover:text-indigo-300 underline break-all transition">$1</a>'
  );
  const links = document.getElementById("modal-links");
  links.innerHTML = "";
  const makeLink = (url, activeText, emptyText, primary) => {
    if (url && url !== "-") {
      const a = document.createElement("a");
      a.href = url; a.target = "_blank"; a.innerText = activeText;
      a.className = primary ? "text-center text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-xl transition" : "text-center text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 py-2.5 rounded-xl transition";
      return a;
    }
    const span = document.createElement("span");
    span.innerText = emptyText;
    span.className = "text-center text-xs text-zinc-600 py-2.5 bg-zinc-950 rounded-xl border border-zinc-800";
    return span;
  };
  links.appendChild(makeLink(t.link_asset, "Buka Folder Asset ↗", "Tidak Ada Asset", true));
  links.appendChild(makeLink(t.referensi, "Buka Link Referensi ↗", "Tidak Ada Referensi", false));
  document.getElementById("brief-modal").classList.remove("hidden");
}

function closeBriefModal() { document.getElementById("brief-modal").classList.add("hidden"); }
function copyBriefText() {
  navigator.clipboard.writeText(document.getElementById("modal-brief").innerText);
  const btn = document.getElementById("copy-brief-btn");
  btn.innerText = "Tersalin ✓";
  setTimeout(() => { btn.innerText = "Salin Teks Brief"; }, 1500);
}
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  const isError = type === "error";
  toast.className = isError
    ? "bg-zinc-900 border border-rose-500/40 text-rose-300 px-4 py-3 rounded-xl shadow-2xl text-xs font-medium flex items-center gap-2.5 transition-all duration-300"
    : "bg-zinc-900 border border-emerald-500/40 text-emerald-300 px-4 py-3 rounded-xl shadow-2xl text-xs font-medium flex items-center gap-2.5 transition-all duration-300";
  toast.innerText = (isError ? "✕  " : "✓  ") + message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function openSuccessModal(payload) {
  const summary = document.getElementById("success-summary");
  if (summary) {
    summary.innerHTML = "";
    const rows = [
      ["Divisi", payload.divisi],
      ["Jenis Konten", payload.jenis_konten],
      ["Urgency", payload.urgency],
      ["Deadline", formatCleanDate(payload.deadline)]
    ];
    rows.forEach(([k, v]) => {
      const line = document.createElement("div");
      line.className = "flex justify-between";
      const s1 = document.createElement("span"); s1.className = "text-zinc-500"; s1.innerText = k + ":";
      const s2 = document.createElement("span"); s2.className = "font-medium text-zinc-200"; s2.innerText = v || "-";
      line.append(s1, s2);
      summary.appendChild(line);
    });
  }
  document.getElementById("success-modal").classList.remove("hidden");
}

function closeSuccessModal() {
  document.getElementById("success-modal").classList.add("hidden");
  switchTab("dashboard");
}

function togglePicDropdown() { document.getElementById("pic-dropdown-menu").classList.toggle("hidden"); }
function handleSearch(val) { searchQuery = val.toLowerCase().trim(); renderTickets(); }
function selectUnassigned() {
  activeFilter = activeFilter === "UNASSIGNED" ? "Semua" : "UNASSIGNED";
  document.getElementById("pic-dropdown-menu").classList.add("hidden");
  renderFilters();
  renderTickets();
}

function selectCompleted() {
  activeFilter = activeFilter === "COMPLETED" ? "Semua" : "COMPLETED";
  document.getElementById("pic-dropdown-menu").classList.add("hidden");
  renderFilters();
  renderTickets();
}

function selectCanceled() {
  activeFilter = activeFilter === "CANCELED" ? "Semua" : "CANCELED";
  document.getElementById("pic-dropdown-menu").classList.add("hidden");
  renderFilters();
  renderTickets();
}

function selectRadar() {
  isRadarOnly = !isRadarOnly;
  visibleLimit = 30;
  // Jika sebelumnya sedang membuka tab Selesai/Canceled, kembalikan ke Semua PIC agar Radar langsung menampilkan tiket aktif
  if (isRadarOnly && (activeFilter === "COMPLETED" || activeFilter === "CANCELED")) {
    activeFilter = "Semua";
  }
  renderFilters();
  renderTickets();
}



document.addEventListener("click", (e) => {
  const m = document.getElementById("pic-dropdown-menu");
  const b = document.getElementById("pic-dropdown-btn");
  if (m && b && !m.contains(e.target) && !b.contains(e.target)) m.classList.add("hidden");
});

function init() {
  const picSelect = document.getElementById("form-pic-select");
  if (picSelect) {
    DESIGNERS.forEach(name => {
      const opt = document.createElement("option");
      opt.value = name; opt.innerText = name;
      picSelect.appendChild(opt);
    });
  }
  fetchTickets();
}

function switchTab(tab) {
  document.getElementById("view-dashboard").classList.toggle("hidden", tab !== "dashboard");
  document.getElementById("view-form").classList.toggle("hidden", tab !== "form");
  document.getElementById("view-report").classList.toggle("hidden", tab !== "report");

  const activeBtn = "px-4 py-1.5 rounded-lg text-sm font-medium bg-indigo-600 text-white transition";
  const inactiveBtn = "px-4 py-1.5 rounded-lg text-sm font-medium text-zinc-400 hover:text-white transition";

  document.getElementById("tab-dashboard").className = tab === "dashboard" ? activeBtn : inactiveBtn;
  document.getElementById("tab-form").className = tab === "form" ? activeBtn : inactiveBtn;
  document.getElementById("tab-report").className = tab === "report" ? activeBtn : inactiveBtn;

  if (tab === "dashboard") fetchTickets();
  if (tab === "report") initMonthlyReport();
  applyRolePermissions();
  if (typeof initRobotGuide === "function") initRobotGuide();
}

async function fetchTickets() {
  const loader = document.getElementById("loading-state");
  const grid = document.getElementById("ticket-grid");
  const cached = localStorage.getItem("designhub_tickets_cache");
  if (cached) {
    try { allTickets = JSON.parse(cached); renderFilters(); renderTickets(); } catch (e) {}
  } else {
    loader.classList.remove("hidden"); grid.classList.add("hidden");
  }
  try {
    const res = await fetch(SCRIPT_URL);
    const freshData = await res.json();
    localStorage.setItem("designhub_tickets_cache", JSON.stringify(freshData));
    if (JSON.stringify(freshData) !== JSON.stringify(allTickets)) {
      allTickets = freshData; renderFilters(); renderTickets();
    }
  } catch (err) {
    if (!cached) loader.innerText = "Gagal memuat data. Cek akses Apps Script.";
  }
}

function renderFilters() {
  populateAdvFilterOptions();
  const m = document.getElementById("pic-dropdown-menu");
  const l = document.getElementById("pic-selected-label");
  const uBtn = document.getElementById("unassigned-btn");
  const uCount = document.getElementById("unassigned-count");
  if (!m) return;
  m.innerHTML = "";

  const act = allTickets.filter(t => !isTicketInactive(t.progress));
  const isDueRadar = (t) => {
    if (t.sisa_hari === "" || t.sisa_hari === undefined || t.sisa_hari === null) return false;
    const cleaned = String(t.sisa_hari).replace(/[^0-9.-]/g, "");
    return cleaned !== "" && !isNaN(Number(cleaned)) && Number(cleaned) <= 1;
  };

  // Hitung jumlah tiket Radar (mengikuti filter PIC jika sedang dipilih)
  const radarPool = activeFilter === "UNASSIGNED"
    ? act.filter(t => !t.pic || t.pic.trim() === "" || t.pic.trim() === "-")
    : (activeFilter === "Semua" || activeFilter === "COMPLETED" || activeFilter === "CANCELED")
      ? act
      : act.filter(t => (t.pic || "").toLowerCase() === activeFilter.toLowerCase());
  const radarList = radarPool.filter(isDueRadar);

  const completedList = allTickets.filter(t => ["selesai", "done"].includes((t.progress || "").toLowerCase().trim()));
  const canceledList = allTickets.filter(t => (t.progress || "").toLowerCase().trim().includes("cancel"));
  const unassignedList = act.filter(t => !t.pic || t.pic.trim() === "" || t.pic.trim() === "-");

  const rCount = document.getElementById("radar-btn-count");
  if (rCount) rCount.innerText = radarList.length;
  if (uCount) uCount.innerText = unassignedList.length;
  const cCount = document.getElementById("completed-count");
  if (cCount) cCount.innerText = completedList.length;
  const xCount = document.getElementById("canceled-count");
  if (xCount) xCount.innerText = canceledList.length;

  const isUnassignedMode = activeFilter === "UNASSIGNED";
  const isCompletedMode = activeFilter === "COMPLETED";
  const isCanceledMode = activeFilter === "CANCELED";

  const baseBtn = "h-9 whitespace-nowrap bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-3 rounded-xl text-xs font-medium flex items-center gap-2 transition";

  const rBtn = document.getElementById("radar-btn");
  if (rBtn) {
    rBtn.className = isRadarOnly
      ? "h-9 whitespace-nowrap bg-rose-600 border border-rose-500 text-white px-3 rounded-xl text-xs font-medium flex items-center gap-2 transition shadow-lg shadow-rose-500/20"
      : baseBtn;
  }

  if (uBtn) {
    uBtn.className = isUnassignedMode
      ? "h-9 whitespace-nowrap bg-indigo-600 border border-indigo-500 text-white px-3 rounded-xl text-xs font-medium flex items-center gap-2 transition"
      : baseBtn;
  }

  const cBtn = document.getElementById("completed-btn");
  if (cBtn) {
    cBtn.className = isCompletedMode
      ? "h-9 whitespace-nowrap bg-emerald-600 border border-emerald-500 text-white px-3 rounded-xl text-xs font-medium flex items-center gap-2 transition"
      : baseBtn;
  }

  const xBtn = document.getElementById("canceled-btn");
  if (xBtn) {
    xBtn.className = isCanceledMode
      ? "h-9 whitespace-nowrap bg-zinc-700 border border-zinc-600 text-white px-3 rounded-xl text-xs font-medium flex items-center gap-2 transition"
      : baseBtn;
  }

  const assignedList = act.filter(t => t.pic && t.pic.trim() !== "" && t.pic.trim() !== "-");
  if (l) {
    l.innerText = (isUnassignedMode || isCompletedMode || isCanceledMode)
      ? "Filter per PIC"
      : activeFilter === "Semua"
        ? "Semua PIC (" + assignedList.length + ")"
        : "PIC: " + activeFilter + " (" + assignedList.filter(t => (t.pic || "").toLowerCase() === activeFilter.toLowerCase()).length + ")";
  }

  ["Semua", ...DESIGNERS].forEach(n => {
    const cnt = n === "Semua" ? assignedList.length : assignedList.filter(t => (t.pic || "").toLowerCase() === n.toLowerCase()).length;
        if (n !== "Semua" && cnt === 0) return;
    const btn = document.createElement("button");
    btn.onclick = () => { activeFilter = n; m.classList.add("hidden"); renderFilters(); renderTickets(); };
    const sel = activeFilter === n;
    btn.className = sel ? "w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium bg-indigo-600 text-white" : "w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-zinc-300 hover:bg-zinc-800";
    const s1 = document.createElement("span"); s1.innerText = n === "Semua" ? "Semua PIC" : n;
    const s2 = document.createElement("span");
    s2.className = sel ? "bg-black/25 px-2 py-0.5 rounded-full text-[11px]" : "bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full text-[11px]";
    s2.innerText = cnt;
    btn.append(s1, s2);
    m.appendChild(btn);
  });
}
function renderTickets() {
  if (window.__v2BoardMode === "my_requests" && typeof window.renderV2MyRequestsDashboard === "function") { try { window.renderV2MyRequestsDashboard(); } catch (e) {} }
  const loader = document.getElementById("loading-state");
  const grid = document.getElementById("ticket-grid");
  loader.classList.add("hidden"); grid.classList.remove("hidden");
  grid.innerHTML = "";
  const activeTickets = allTickets.filter(t => !isTicketInactive(t.progress));
  let filtered = activeTickets;

  if (activeFilter === "COMPLETED") {
    filtered = allTickets.filter(t => ["selesai", "done"].includes((t.progress || "").toLowerCase().trim()));
  } else if (activeFilter === "CANCELED") {
    filtered = allTickets.filter(t => (t.progress || "").toLowerCase().trim().includes("cancel"));
  } else if (activeFilter === "UNASSIGNED") {
    filtered = activeTickets.filter(t => !t.pic || t.pic.trim() === "" || t.pic.trim() === "-");
  } else if (activeFilter === "Semua") {
    filtered = activeTickets.filter(t => t.pic && t.pic.trim() !== "" && t.pic.trim() !== "-");
  } else {
    filtered = activeTickets.filter(t => (t.pic || "").toLowerCase() === activeFilter.toLowerCase());
  }
  filtered = filtered.filter(matchesAdvFilters);

  if (isRadarOnly) {
    filtered = filtered.filter(t => {
      if (t.sisa_hari === "" || t.sisa_hari === undefined || t.sisa_hari === null) return false;
      const cleaned = String(t.sisa_hari).replace(/[^0-9.-]/g, "");
      return cleaned !== "" && !isNaN(Number(cleaned)) && Number(cleaned) <= 1;
    });
  }


  if (searchQuery) {
    filtered = filtered.filter(t => [t.ticket_id, t.divisi, t.jenis_konten, t.brief, t.pic, t.email].some(v => String(v || "").toLowerCase().includes(searchQuery)));
  }

  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "col-span-full text-center py-12 text-zinc-500 border border-dashed border-zinc-800 rounded-2xl";
    empty.innerText = activeFilter === "UNASSIGNED" ? "Semua tiket sudah ter-assign ke PIC!" : "Tidak ada antrean tiket aktif untuk " + activeFilter + ".";
    grid.appendChild(empty); return;
  }

    const getSisaHariNum = (sisa) => {
    if (sisa === "" || sisa === undefined || sisa === null) return 999999;
    const cleaned = String(sisa).replace(/[^0-9.-]/g, "");
    if (cleaned === "" || isNaN(Number(cleaned))) return 999999;
    return Number(cleaned);
  };

  const sortedTickets = filtered.slice().sort((a, b) => {
    if (activeFilter === "COMPLETED" || activeFilter === "CANCELED") return 0;
    return getSisaHariNum(a.sisa_hari) - getSisaHariNum(b.sisa_hari);
  });

const finalOrdered = (activeFilter === "COMPLETED" || activeFilter === "CANCELED") ? sortedTickets.reverse() : sortedTickets;
const ticketsToShow = finalOrdered.slice(0, visibleLimit);

ticketsToShow.forEach(t => {
    const card = document.createElement("div");
    card.className = "bg-zinc-900/70 border border-zinc-800/90 hover:border-indigo-500/50 rounded-2xl p-5 flex flex-col justify-between transition";
    const top = document.createElement("div");
    const header = document.createElement("div");
    header.className = "flex items-center justify-between gap-2 mb-3";
    const idBadge = document.createElement("span");
    idBadge.className = "text-xs font-mono font-semibold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-md";
    idBadge.innerText = t.ticket_id;
    const rightBadges = document.createElement("div");
    rightBadges.className = "flex items-center gap-1.5";
    const urgBadge = document.createElement("span");
    urgBadge.className = "text-[11px] font-medium px-2 py-0.5 rounded-md " + getUrgencyBadgeClass(t.urgency);
    urgBadge.innerText = t.urgency || "Normal";
    rightBadges.appendChild(urgBadge);
    if (t.sisa_hari !== "" && t.sisa_hari !== undefined && !isNaN(Number(t.sisa_hari))) {
      const sisaNum = Number(t.sisa_hari);
      const sisaBadge = document.createElement("span");
      let sisaColor = "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"; // > 3 hari (Hijau)
      if (sisaNum <= 1) {
        sisaColor = "bg-rose-500/15 text-rose-400 border border-rose-500/30"; // <= 1 hari / minus (Merah)
      } else if (sisaNum <= 3) {
        sisaColor = "bg-orange-500/15 text-orange-400 border border-orange-500/30"; // 2 - 3 hari (Oranye)
      }
      sisaBadge.className = "text-[11px] font-medium px-2 py-0.5 rounded-md " + sisaColor;
      sisaBadge.innerText = sisaNum + " Hari";
      rightBadges.appendChild(sisaBadge);
    }
    header.append(idBadge, rightBadges);
    const meta = document.createElement("div");
    meta.className = "text-xs text-zinc-400 mb-2.5 truncate";
    meta.innerText = t.divisi + " • " + t.jenis_konten;
    const briefBox = document.createElement("div");
    briefBox.className = "cursor-pointer group bg-zinc-950/70 hover:bg-zinc-950 p-3.5 rounded-xl border border-zinc-800/80 hover:border-indigo-500/40 mb-3.5 transition";
    briefBox.onclick = () => openBriefModal(t.ticket_id);
    const briefText = document.createElement("p");
    briefText.className = "text-zinc-300 text-xs leading-relaxed line-clamp-3 mb-2";
    briefText.innerText = t.brief;
    const briefHint = document.createElement("div");
    briefHint.className = "text-[11px] font-medium text-indigo-400 group-hover:text-indigo-300 flex items-center justify-between";
    briefHint.innerText = "Klik untuk baca brief lengkap ↗";
    briefBox.append(briefText, briefHint);
    top.append(header, meta, briefBox);

        const role = currentUser ? currentUser.role : "REQUESTER";
    const isAdmin = role === "ADMIN";
    const isDesigner = role === "DESIGNER";

    const bottom = document.createElement("div");
    bottom.className = "space-y-3";

    const picRow = document.createElement("div");
    picRow.className = "pt-3 border-t border-zinc-800/80 flex items-center justify-between gap-2 text-xs";

    // 1. HAK AKSES PIC: Hanya ADMIN (Lead/SPV/Daily PIC) yang dapat dropdown ubah PIC
    if (isAdmin) {
      const picSel = document.createElement("select");
      picSel.id = "pic-" + t.ticket_id;
      picSel.className = "bg-zinc-900 border border-zinc-700 text-zinc-100 font-semibold text-xs rounded-lg px-2 py-1 focus:outline-none focus:border-indigo-500 max-w-[165px]";
      const defOpt = document.createElement("option");
      defOpt.value = "";
      defOpt.innerText = "PIC: Belum Di-assign";
      picSel.appendChild(defOpt);
      DESIGNERS.forEach(d => {
        const opt = document.createElement("option");
        opt.value = d;
        opt.innerText = "PIC: " + d;
        if ((t.pic || "").toLowerCase().trim() === d.toLowerCase()) opt.selected = true;
        picSel.appendChild(opt);
      });
      picRow.appendChild(picSel);
    } else {
      // DESIGNER & REQUESTER hanya melihat teks nama PIC (tidak bisa mengubah)
      const picInfo = document.createElement("div");
      picInfo.className = "font-semibold text-zinc-200 truncate";
      picInfo.innerText = "PIC: " + (t.pic || "Belum Di-assign");
      picRow.appendChild(picInfo);
    }

    const dlInfo = document.createElement("div");
    dlInfo.className = "text-amber-400 font-medium shrink-0";
    dlInfo.innerText = "DL: " + formatCleanDate(t.deadline);
    picRow.appendChild(dlInfo);

    const linkRow = document.createElement("div");
    linkRow.className = "flex flex-wrap gap-2";

    // Fungsi mengekstrak semua link https:// dari teks (aman meski dipisah enter, spasi, atau koma)
    const extractUrls = (rawText) => {
      if (!rawText || rawText === "-") return [];
      const matches = String(rawText).match(/https?:\/\/[^\s,]+/g);
      return matches ? matches : [];
    };

    const renderLinkButtons = (rawText, singleLabel, multiPrefix, emptyLabel) => {
      const urls = extractUrls(rawText);
      if (urls.length === 0) {
        const span = document.createElement("span");
        span.className = "flex-1 text-center text-[11px] text-zinc-600 py-1.5 bg-zinc-950/40 rounded-lg";
        span.innerText = emptyLabel;
        linkRow.appendChild(span);
      } else if (urls.length === 1) {
        const a = document.createElement("a");
        a.href = urls[0];
        a.target = "_blank";
        a.className = "flex-1 text-center text-[11px] font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 py-1.5 px-2 rounded-lg transition truncate";
        a.innerText = singleLabel;
        linkRow.appendChild(a);
      } else {
        // Jika ada 2 link atau lebih, pecah otomatis jadi tombol Asset 1, Asset 2, dst.
        urls.forEach((u, idx) => {
          const a = document.createElement("a");
          a.href = u;
          a.target = "_blank";
          a.className = "flex-1 min-w-[75px] text-center text-[11px] font-medium bg-zinc-800 hover:bg-indigo-600 text-zinc-200 hover:text-white py-1.5 px-2 rounded-lg transition truncate";
          a.innerText = `${multiPrefix} ${idx + 1} ↗`;
          linkRow.appendChild(a);
        });
      }
    };

    renderLinkButtons(t.link_asset, "Asset Foto ↗", "Asset", "No Asset");
    renderLinkButtons(t.referensi, "Referensi ↗", "Ref", "No Ref");

    bottom.append(picRow, linkRow);

    // 2. HAK AKSES KONTROL BAWAH: ADMIN & DESIGNER bisa ubah status/link, REQUESTER hanya Viewer
    if (isAdmin || isDesigner) {
      const ctrlBox = document.createElement("div");
      ctrlBox.className = "bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-800/80 space-y-2";
      const inputRow = document.createElement("div");
      inputRow.className = "flex gap-1.5";
      const sel = document.createElement("select");
      sel.id = "prog-" + t.ticket_id;
      sel.className = "bg-zinc-900 border border-zinc-700 text-zinc-200 text-[11px] rounded-lg px-2 py-1.5 focus:outline-none focus:border-indigo-500";
      ["Belum Dikerjakan", "On Progress", "Revisi", "Selesai", "Canceled"].forEach(optVal => {
        const o = document.createElement("option");
        o.value = optVal; o.innerText = optVal;
        if ((t.progress || "").toLowerCase().trim() === optVal.toLowerCase()) o.selected = true;
        sel.appendChild(o);
      });
      const inp = document.createElement("input");
      inp.type = "url"; inp.id = "link-" + t.ticket_id; inp.value = t.link_design || ""; inp.placeholder = "Tempel link hasil desain...";
      inp.className = "w-full bg-zinc-900 border border-zinc-700 text-zinc-200 text-[11px] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500";
      inputRow.append(sel, inp);
      const saveBtn = document.createElement("button");
      saveBtn.className = "w-full bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 text-[11px] font-medium py-1.5 rounded-lg transition";
      saveBtn.innerText = "Simpan Progres";
      saveBtn.onclick = () => updateTicket(t.ticket_id, saveBtn);
      ctrlBox.append(inputRow, saveBtn);
      bottom.appendChild(ctrlBox);
    } else {
      // Tampilan khusus REQUESTER (Viewer Only)
      const statusBadge = document.createElement("div");
      statusBadge.className = "bg-zinc-950/60 border border-zinc-800/80 px-3 py-2 rounded-xl text-[11px] text-zinc-400 flex items-center justify-between";
      statusBadge.innerHTML = `<span>Status Pengerjaan:</span><span class="font-semibold text-indigo-400">${t.progress || "Belum Dikerjakan"}</span>`;
      bottom.appendChild(statusBadge);
    }

    card.append(top, bottom);
    grid.appendChild(card);

  });
    if (finalOrdered.length > visibleLimit) {
    const loadMoreWrap = document.createElement("div");
    loadMoreWrap.className = "col-span-full flex justify-center pt-4 pb-8";
    const loadMoreBtn = document.createElement("button");
    loadMoreBtn.className = "bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 px-6 py-2.5 rounded-xl text-xs font-semibold transition shadow-lg";
    const remaining = finalOrdered.length - visibleLimit;
    loadMoreBtn.innerText = `Muat 30 Tiket Berikutnya (Sisa ${remaining} tiket)`;
    loadMoreBtn.onclick = () => {
      visibleLimit += 30;
      renderTickets();
    };
    loadMoreWrap.appendChild(loadMoreBtn);
    grid.appendChild(loadMoreWrap);
  }

  const drawer = document.getElementById("insights-drawer");
  if (drawer && !drawer.classList.contains("translate-x-full")) {
    renderInsights();
  }
}

async function updateTicket(ticketId, btn) {
  const picEl = document.getElementById("pic-" + ticketId);
  const pic = picEl ? picEl.value : (allTickets.find(t => String(t.ticket_id) === String(ticketId))?.pic || "");
  const progress = document.getElementById("prog-" + ticketId).value;
  const link_design = document.getElementById("link-" + ticketId).value;
  const origText = btn.innerText;
  btn.disabled = true;
  btn.innerText = "Menyimpan...";

  try {
    await fetch(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "update", ticket_id: ticketId, pic: pic, progress: progress, link_design: link_design })
    });
    
    const target = allTickets.find(t => String(t.ticket_id) === String(ticketId));
    if (target) {
      target.pic = pic;
      target.progress = progress;
      target.link_design = link_design;
      localStorage.setItem("designhub_tickets_cache", JSON.stringify(allTickets));
    }
    
    showToast("Perubahan tiket " + ticketId + " tersimpan!");
    setTimeout(() => {
      renderFilters();
      renderTickets();
    }, 300);
  } catch (err) {
    showToast("Gagal terhubung ke server.", "error");
    btn.innerText = origText;
    btn.disabled = false;
  }
}

document.getElementById("request-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const btn = document.getElementById("submit-btn");
  btn.disabled = true;
  btn.innerText = "Mengirim Brief...";
  const payload = Object.fromEntries(new FormData(e.target).entries());
  try {
    await fetch(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    e.target.reset();
    openSuccessModal(payload);
  } catch (err) {
    showToast("Gagal mengirim brief. Periksa koneksi internet.", "error");
  } finally {
    btn.disabled = false;
    btn.innerText = "Kirim Brief & Buat Tiket";
  }
});

async function silentSync() {
  if (document.getElementById("view-dashboard").classList.contains("hidden")) return;
  const tag = document.activeElement ? document.activeElement.tagName : "";
  if (["INPUT", "SELECT", "TEXTAREA"].includes(tag)) return;
  try {
    const res = await fetch(SCRIPT_URL);
    const fresh = await res.json();
    localStorage.setItem("designhub_tickets_cache", JSON.stringify(fresh));
    if (JSON.stringify(fresh) !== JSON.stringify(allTickets)) {
      if (fresh.length > allTickets.length) playSoftDing();
      allTickets = fresh;
      renderFilters();
      renderTickets();
    }
  } catch (e) {}
}

setInterval(silentSync, 15000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) silentSync(); });
function insertBriefTemplate() {
  const ta = document.getElementById("brief-textarea");
  if (!ta) return;
  ta.value = "Kebutuhan : \nUkuran : \nHeadline : \nBrief : \nNote : ";
  ta.focus();
}

function toggleInsights() {
  const drawer = document.getElementById("insights-drawer");
  if (!drawer) return;
  const isClosed = drawer.classList.contains("translate-x-full");
  if (isClosed) {
    renderInsights();
    drawer.classList.remove("translate-x-full");
  } else {
    drawer.classList.add("translate-x-full");
  }
}

function renderInsights() {
  // 1. TOP DESIGNER LEADERBOARD (Berdasarkan status Selesai)
  if (document.body.classList.contains("v2-role-requester")) { if (typeof window.__applyFullGlobalInsights === "function") window.__applyFullGlobalInsights(); return; }
  const lbEl = document.getElementById("widget-leaderboard");
  if (lbEl) {
    lbEl.innerHTML = "";
    const doneCounts = {};
    allTickets.forEach(t => {
      const p = (t.pic || "").trim();
      const s = (t.progress || "").toLowerCase().trim();
      if (p && p !== "-" && (s === "selesai" || s === "done")) {
        const matched = DESIGNERS.find(d => d.toLowerCase() === p.toLowerCase()) || p;
        doneCounts[matched] = (doneCounts[matched] || 0) + 1;
      }
    });
    const sortedLb = Object.entries(doneCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const medals = ["🥇", "🥈", "🥉", "4.", "5."];
    if (sortedLb.length === 0) {
      lbEl.innerHTML = '<div class="text-zinc-500">Belum ada tiket berstatus Selesai.</div>';
    } else {
      sortedLb.forEach(([name, count], idx) => {
        const row = document.createElement("div");
        row.className = "flex items-center justify-between bg-zinc-950/70 px-3 py-2 rounded-xl border border-zinc-800/80";
        row.innerHTML = `<div class="flex items-center gap-2 font-medium text-zinc-200"><span>${medals[idx]}</span><span>${name}</span></div><span class="font-bold text-indigo-400">${count} tiket</span>`;
        lbEl.appendChild(row);
      });
    }
  }

    // 5. TOP DIVISI PALING SERING URGENT (HIGH)
  if(document.body.classList.contains("v2-role-requester")){if(typeof window.__applyFullGlobalInsights==="function")window.__applyFullGlobalInsights();return;}const urgDivEl = document.getElementById("widget-urgent-divisions");
  if (urgDivEl) {
    urgDivEl.innerHTML = "";
    const highCounts = {};
    allTickets.forEach(t => {
      const d = (t.divisi || "").trim();
      const u = (t.urgency || "").toLowerCase().trim();
      if (d && (u.includes("high") || u.includes("urgent"))) {
        highCounts[d] = (highCounts[d] || 0) + 1;
      }
    });
    const sortedUrgDiv = Object.entries(highCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (sortedUrgDiv.length === 0) {
      urgDivEl.innerHTML = '<div class="text-zinc-500">Belum ada tiket berstatus High.</div>';
    } else {
      sortedUrgDiv.forEach(([divName, count]) => {
        const row = document.createElement("div");
        row.className = "flex items-center justify-between bg-zinc-950/70 px-3 py-2 rounded-xl border border-zinc-800/80";
        row.innerHTML = `<span class="text-zinc-300 truncate">${divName}</span><span class="text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-md font-semibold text-[11px] shrink-0">${count} High</span>`;
        urgDivEl.appendChild(row);
      });
    }
  }


  // 2. DEADLINE RADAR (Tiket aktif dengan sisa hari <= 1 / minus)
  const radarEl = document.getElementById("widget-radar");
  const radarCount = document.getElementById("radar-count");
  if (radarEl) {
    radarEl.innerHTML = "";
    const active = allTickets.filter(t => !isTicketInactive(t.progress));
    const urgentDeadlines = active
      .filter(t => t.sisa_hari !== "" && t.sisa_hari !== undefined && !isNaN(Number(t.sisa_hari)) && Number(t.sisa_hari) <= 1)
      .sort((a, b) => Number(a.sisa_hari) - Number(b.sisa_hari));
    if (radarCount) radarCount.innerText = urgentDeadlines.length;
    if (urgentDeadlines.length === 0) {
      radarEl.innerHTML = '<div class="text-zinc-500">Aman! Tidak ada tiket mepet deadline.</div>';
    } else {
      urgentDeadlines.forEach(t => {
        const item = document.createElement("div");
        item.onclick = () => openBriefModal(t.ticket_id);
        item.className = "cursor-pointer bg-zinc-950/70 hover:bg-zinc-950 p-2.5 rounded-xl border border-zinc-800/80 hover:border-rose-500/40 transition flex items-center justify-between gap-2";
        const sisaNum = Number(t.sisa_hari);
        const sisaText = sisaNum < 0 ? `Telat ${Math.abs(sisaNum)}h` : sisaNum === 0 ? "Hari Ini" : "Besok";
        item.innerHTML = `<div class="min-w-0"><div class="font-mono font-bold text-zinc-200 truncate">${t.ticket_id} <span class="font-sans font-normal text-zinc-400">• ${t.pic || 'Belum'}</span></div><div class="text-[11px] text-zinc-400 truncate">${t.divisi} - ${t.jenis_konten}</div></div><span class="shrink-0 text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30">${sisaText}</span>`;
        radarEl.appendChild(item);
      });
    }
  }

  // 3. BEBAN KERJA AKTIF (Workload Bar)
  const rEl=document.getElementById("widget-deadline-radar");if(rEl&&typeof d.urgentRadarCount==="number"){const b=rEl.parentElement?.querySelector("span");if(b)b.innerText=String(d.urgentRadarCount);rEl.innerHTML=d.urgentRadarCount===0?"<div class=\"text-zinc-500\">Aman! Tidak ada tiket mepet deadline.</div>":"<div class=\"text-rose-400 font-bold\">"+d.urgentRadarCount+" tiket mendekati deadline (<= 2 hari).</div>";}const wlEl = document.getElementById("widget-workload");
  if (wlEl) {
    wlEl.innerHTML = "";
    const active = allTickets.filter(t => !isTicketInactive(t.progress));
    const wlCounts = DESIGNERS.map(name => ({
      name,
      count: active.filter(t => (t.pic || "").toLowerCase() === name.toLowerCase()).length
    })).filter(item => item.count > 0).sort((a, b) => b.count - a.count);

    const maxWl = wlCounts.length > 0 ? wlCounts[0].count : 1;
    if (wlCounts.length === 0) {
      wlEl.innerHTML = '<div class="text-zinc-500">Semua desainer sedang kosong.</div>';
    } else {
      wlCounts.forEach(item => {
        const pct = Math.round((item.count / maxWl) * 100);
        const barColor = item.count >= 6 ? "bg-rose-500" : item.count >= 3 ? "bg-amber-500" : "bg-indigo-500";
        const row = document.createElement("div");
        row.className = "space-y-1";
        row.innerHTML = `<div class="flex justify-between text-[11px]"><span class="font-medium text-zinc-200">${item.name}</span><span class="text-zinc-400">${item.count} aktif</span></div><div class="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden"><div class="h-full ${barColor} rounded-full" style="width: ${pct}%"></div></div>`;
        wlEl.appendChild(row);
      });
    }
  }

  // 4. TOP REQUESTER (DIVISI)
  const divEl = document.getElementById("widget-divisions");
  if (divEl) {
    divEl.innerHTML = "";
    const divCounts = {};
    allTickets.forEach(t => {
      const d = (t.divisi || "").trim();
      if (d) divCounts[d] = (divCounts[d] || 0) + 1;
    });
    const sortedDiv = Object.entries(divCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (sortedDiv.length === 0) {
      divEl.innerHTML = '<div class="text-zinc-500">Belum ada data divisi.</div>';
    } else {
      sortedDiv.forEach(([divName, count]) => {
        const row = document.createElement("div");
        row.className = "flex items-center justify-between bg-zinc-950/70 px-3 py-2 rounded-xl border border-zinc-800/80";
        row.innerHTML = `<span class="text-zinc-300 truncate">${divName}</span><span class="text-zinc-400 font-semibold shrink-0">${count} req</span>`;
        divEl.appendChild(row);
      });
    }
  }
}

let divChartInstance = null;
let picChartInstance = null;
let currentReportData = [];

function getYearMonthKey(rawTimestamp) {
  if (!rawTimestamp) return null;
  const d = new Date(rawTimestamp);
  if (!isNaN(d.getTime())) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    return `${y}-${m}`;
  }
  return null;
}

function formatMonthTitle(ymKey) {
  if (!ymKey) return "-";
  const [y, m] = ymKey.split("-");
  const dateObj = new Date(Number(y), Number(m) - 1, 1);
  return dateObj.toLocaleDateString("id-ID", { month: "long", year: "numeric" });
}

function initMonthlyReport() {
  const select = document.getElementById("report-month-select");
  if (!select) return;
  const monthSet = new Set();
  allTickets.forEach(t => {
    const ym = getYearMonthKey(t.timestamp) || getYearMonthKey(t.deadline);
    if (ym) monthSet.add(ym);
  });

  const sortedMonths = Array.from(monthSet).sort().reverse();
  const prevVal = select.value;
  select.innerHTML = "";

  if (sortedMonths.length === 0) {
    const opt = document.createElement("option");
    opt.value = ""; opt.innerText = "Belum ada data tanggal";
    select.appendChild(opt);
    return;
  }

  sortedMonths.forEach(ym => {
    const opt = document.createElement("option");
    opt.value = ym;
    opt.innerText = formatMonthTitle(ym);
    select.appendChild(opt);
  });

  if (prevVal && sortedMonths.includes(prevVal)) select.value = prevVal;
  renderMonthlyReport();
}

function renderMonthlyReport() {
  const select = document.getElementById("report-month-select");
  if (!select || !select.value) return;
  const selectedYM = select.value;
  const monthTitle = formatMonthTitle(selectedYM);

  currentReportData = allTickets.filter(t => {
    const ym = getYearMonthKey(t.timestamp) || getYearMonthKey(t.deadline);
    return ym === selectedYM;
  });

  const totalReq = currentReportData.length;
  const highTickets = currentReportData.filter(t => {
    const u = (t.urgency || "").toLowerCase();
    return u.includes("high") || u.includes("urgent");
  });

  // Hitung per Divisi (Total & High)
  const divTotal = {};
  const divHigh = {};
  currentReportData.forEach(t => {
    const d = (t.divisi || "Lainnya").trim();
    divTotal[d] = (divTotal[d] || 0) + 1;
    const u = (t.urgency || "").toLowerCase();
    if (u.includes("high") || u.includes("urgent")) {
      divHigh[d] = (divHigh[d] || 0) + 1;
    }
  });

  const topDivEntry = Object.entries(divTotal).sort((a, b) => b[1] - a[1])[0];
  const topHighDivEntry = Object.entries(divHigh).sort((a, b) => b[1] - a[1])[0];

  // Isi 4 Kartu Summary
  document.getElementById("rep-total").innerText = totalReq;
  document.getElementById("rep-month-label").innerText = "Periode: " + monthTitle;
  document.getElementById("rep-top-div").innerText = topDivEntry ? topDivEntry[0] : "-";
  document.getElementById("rep-top-div-count").innerText = topDivEntry ? `${topDivEntry[1]} request masuk` : "0 request";
  document.getElementById("rep-total-high").innerText = highTickets.length;
  const pctHigh = totalReq > 0 ? Math.round((highTickets.length / totalReq) * 100) : 0;
  document.getElementById("rep-high-pct").innerText = `${pctHigh}% dari total bulan ini`;
  const highLbEl = document.getElementById("rep-high-leaderboard");
  if (highLbEl) {
    highLbEl.innerHTML = "";
    const sortedHighDivs = Object.entries(divHigh).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const rankBadges = ["1.", "2.", "3.", "4.", "5."];
    if (sortedHighDivs.length === 0) {
      highLbEl.innerHTML = '<div class="text-zinc-500 py-2">Tidak ada tiket High bulan ini.</div>';
    } else {
      sortedHighDivs.forEach(([divName, count], idx) => {
        const row = document.createElement("div");
        row.className = "flex items-center justify-between gap-2";
        row.innerHTML = `<span class="text-zinc-200 font-medium truncate"><span class="text-zinc-500 mr-1">${rankBadges[idx]}</span>${divName}</span><span class="text-rose-400 font-bold shrink-0">${count} High</span>`;
        highLbEl.appendChild(row);
      });
    }
  }

  // Hitung per PIC
  const picCounts = {};
  currentReportData.forEach(t => {
    const rawPic = (t.pic || "").trim();
    if (rawPic && rawPic !== "-") {
      const matched = DESIGNERS.find(d => d.toLowerCase() === rawPic.toLowerCase()) || rawPic;
      picCounts[matched] = (picCounts[matched] || 0) + 1;
    } else {
      picCounts["Belum Di-assign"] = (picCounts["Belum Di-assign"] || 0) + 1;
    }
  });

  // Render Chart 1: Divisi (Total vs High)
  const piePalette = [
    "#F59E0B", "#ec4899", "#10b981", "#f59e0b", "#06b6d4",
    "#8b5cf6", "#f43f5e", "#14b8a6", "#eab308", "#3b82f6",
    "#a855f7", "#ef4444", "#22c55e", "#fb923c"
  ];

  // Plugin custom untuk mencetak angka langsung di atas irisan chart
  const sliceValuePlugin = {
    id: "sliceValuePlugin",
    afterDatasetsDraw(chart) {
      const { ctx, data } = chart;
      const dataset = data.datasets[0];
      const total = dataset.data.reduce((a, b) => a + b, 0);
      if (!total) return;

      ctx.save();
      ctx.font = "bold 11px 'Plus Jakarta Sans', sans-serif";
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      chart.getDatasetMeta(0).data.forEach((arc, index) => {
        const val = dataset.data[index];
        const pct = (val / total) * 100;
        if (pct >= 6) { // Hanya cetak angka di irisan >= 6% agar tidak bertumpuk
          const pos = arc.tooltipPosition();
          ctx.fillText(val, pos.x, pos.y);
        }
      });
      ctx.restore();
    }
  };

  // Render Chart 1: Doughnut Chart Request per Divisi
  const sortedDivEntries = Object.entries(divTotal).sort((a, b) => b[1] - a[1]);
  const divTotalSum = sortedDivEntries.reduce((acc, e) => acc + e[1], 0);
  const divLabels = sortedDivEntries.map(([name, val]) => {
    const pct = divTotalSum > 0 ? Math.round((val / divTotalSum) * 100) : 0;
    return `${name} — ${val} (${pct}%)`;
  });
  const divTotalVals = sortedDivEntries.map(e => e[1]);

  if (divChartInstance) divChartInstance.destroy();
  const ctxDiv = document.getElementById("chart-division").getContext("2d");
  divChartInstance = new Chart(ctxDiv, {
    type: "doughnut",
    plugins: [sliceValuePlugin],
    data: {
      labels: divLabels,
      datasets: [{
        data: divTotalVals,
        backgroundColor: piePalette,
        borderColor: "#18181b",
        borderWidth: 2,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "55%",
      plugins: {
        legend: {
          position: "right",
          labels: { color: "#e4e4e7", font: { size: 11 }, boxWidth: 12, padding: 10 }
        }
      }
    }
  });

  // Render Chart 2: Pie Chart Distribusi Tiket per PIC
  const sortedPic = Object.entries(picCounts).sort((a, b) => b[1] - a[1]);
  const picTotalSum = sortedPic.reduce((acc, e) => acc + e[1], 0);
  const picLabels = sortedPic.map(([name, val]) => {
    const pct = picTotalSum > 0 ? Math.round((val / picTotalSum) * 100) : 0;
    return `${name} — ${val} (${pct}%)`;
  });
  const picVals = sortedPic.map(e => e[1]);

  if (picChartInstance) picChartInstance.destroy();
  const ctxPic = document.getElementById("chart-pic").getContext("2d");
  picChartInstance = new Chart(ctxPic, {
    type: "pie",
    plugins: [sliceValuePlugin],
    data: {
      labels: picLabels,
      datasets: [{
        data: picVals,
        backgroundColor: piePalette,
        borderColor: "#18181b",
        borderWidth: 2,
        hoverOffset: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "right",
          labels: { color: "#e4e4e7", font: { size: 11 }, boxWidth: 12, padding: 10 }
        }
      }
    }
  });
}

// Download 1: Gabungkan Kedua Chart Menjadi 1 Gambar PNG Rapi
function downloadReportPNG() {
  const select = document.getElementById("report-month-select");
  const monthTitle = formatMonthTitle(select.value);
  const c1 = document.getElementById("chart-division");
  const c2 = document.getElementById("chart-pic");

  const scale = 3; // Resolusi 3x HD Retina
  const baseW = 1240;
  const targetW = 540;
  const ratio1 = c1.height / c1.width;
  const ratio2 = c2.height / c2.width;
  const chartH = Math.round(targetW * Math.max(ratio1, ratio2));
  const baseH = 310 + chartH;

  const exportCanvas = document.createElement("canvas");
  exportCanvas.width = baseW * scale;
  exportCanvas.height = baseH * scale;
  const ctx = exportCanvas.getContext("2d");

  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // Helper gambar kotak kartu dengan sudut melengkung (rounded rectangle)
  const drawCard = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = "#121215";
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#27272a";
    ctx.stroke();
  };

  // 1. Background Utama
  ctx.fillStyle = "#09090b";
  ctx.fillRect(0, 0, baseW, baseH);

  // 2. Header Laporan
  ctx.fillStyle = "#f4f4f5";
  ctx.font = "bold 24px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Monthly Design Report", 40, 48);

  ctx.fillStyle = "#FBBF24";
  ctx.font = "bold 14px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Periode: " + monthTitle, 40, 72);

  // 3. Gambar 4 Kotak Kartu KPI (Persis seperti di Web)
  const cardW = 278;
  const cardH = 122;
  const cardY = 95;
  const gap = 16;

  // Kartu 1: Total Request
  drawCard(40, cardY, cardW, cardH, 16);
  ctx.fillStyle = "#a1a1aa"; ctx.font = "12px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Total Request Masuk", 58, cardY + 28);
  ctx.fillStyle = "#f4f4f5"; ctx.font = "bold 30px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(document.getElementById("rep-total").innerText, 58, cardY + 68);
  ctx.fillStyle = "#FBBF24"; ctx.font = "11px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(document.getElementById("rep-month-label").innerText, 58, cardY + 96);

  // Kartu 2: Divisi Paling Banyak Request
  const x2 = 40 + (cardW + gap);
  drawCard(x2, cardY, cardW, cardH, 16);
  ctx.fillStyle = "#a1a1aa"; ctx.font = "12px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Divisi Paling Banyak Request", x2 + 18, cardY + 28);
  ctx.fillStyle = "#f4f4f5"; ctx.font = "bold 22px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(document.getElementById("rep-top-div").innerText, x2 + 18, cardY + 66);
  ctx.fillStyle = "#34d399"; ctx.font = "11px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(document.getElementById("rep-top-div-count").innerText, x2 + 18, cardY + 96);

  // Kartu 3: Total Tiket Urgent (High)
  const x3 = 40 + (cardW + gap) * 2;
  drawCard(x3, cardY, cardW, cardH, 16);
  ctx.fillStyle = "#a1a1aa"; ctx.font = "12px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Total Tiket Urgent (High)", x3 + 18, cardY + 28);
  ctx.fillStyle = "#fb7185"; ctx.font = "bold 30px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(document.getElementById("rep-total-high").innerText, x3 + 18, cardY + 68);
  ctx.fillStyle = "#a1a1aa"; ctx.font = "11px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(document.getElementById("rep-high-pct").innerText, x3 + 18, cardY + 96);

  // Kartu 4: Top 3 Divisi Sering High (Leaderboard)
  const x4 = 40 + (cardW + gap) * 3;
  drawCard(x4, cardY, cardW, cardH, 16);
  ctx.fillStyle = "#a1a1aa"; ctx.font = "12px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Top Divisi Sering High", x4 + 18, cardY + 26);

  const lbRows = document.querySelectorAll("#rep-high-leaderboard > div");
  if (lbRows.length === 0 || lbRows[0].innerText.includes("Tidak ada")) {
    ctx.fillStyle = "#71717a"; ctx.font = "11px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText("Tidak ada tiket High bulan ini.", x4 + 18, cardY + 55);
  } else {
    lbRows.forEach((row, idx) => {
      const spans = row.querySelectorAll("span");
      if (spans.length >= 2) {
        const divName = spans[0].innerText;
        const countText = spans[spans.length - 1].innerText;
        const rowY = cardY + 50 + (idx * 22);
        ctx.fillStyle = "#e4e4e7"; ctx.font = "600 11px 'Plus Jakarta Sans', sans-serif";
        ctx.fillText(divName, x4 + 18, rowY);
        ctx.fillStyle = "#fb7185"; ctx.font = "bold 11px 'Plus Jakarta Sans', sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(countText, x4 + cardW - 18, rowY);
        ctx.textAlign = "left";
      }
    });
  }

  // 4. Gambar 2 Kotak Bingkai Chart di Bawahnya
  const chartBoxY = cardY + cardH + 20;
  const chartBoxW = 570;
  const chartBoxH = chartH + 65;

  // Kotak Chart Kiri
  drawCard(40, chartBoxY, chartBoxW, chartBoxH, 16);
  ctx.fillStyle = "#f4f4f5"; ctx.font = "bold 14px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Proporsi Request per Divisi", 58, chartBoxY + 30);
  ctx.drawImage(c1, 55, chartBoxY + 45, targetW, Math.round(targetW * ratio1));

  // Kotak Chart Kanan
  const rightChartX = 40 + chartBoxW + 20;
  drawCard(rightChartX, chartBoxY, chartBoxW, chartBoxH, 16);
  ctx.fillStyle = "#f4f4f5"; ctx.font = "bold 14px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Distribusi Tiket per PIC Desainer", rightChartX + 18, chartBoxY + 30);
  ctx.drawImage(c2, rightChartX + 15, chartBoxY + 45, targetW, Math.round(targetW * ratio2));

  // 5. Simpan & Download File PNG HD
  const link = document.createElement("a");
  link.download = `Monthly-Design-Report-${select.value}-HD.png`;
  link.href = exportCanvas.toDataURL("image/png", 1.0);
  link.click();
  showToast("Chart laporan bulanan HD berhasil diunduh!");
}

// Download 2: Export Data Detail Bulan Terpilih ke CSV (Excel)
function downloadReportCSV() {
  const select = document.getElementById("report-month-select");
  if (currentReportData.length === 0) return;

  const headers = ["ID Ticket", "Timestamp", "Email", "Divisi", "Jenis Konten", "Deadline", "Urgency", "PIC", "Progress", "Link Design"];
  const rows = currentReportData.map(t => [
    t.ticket_id, t.timestamp, t.email, t.divisi, t.jenis_konten,
    formatCleanDate(t.deadline), t.urgency, t.pic || "Belum Di-assign", t.progress, t.link_design
  ].map(val => `"${String(val || "").replace(/"/g, '""')}"`).join(","));

  const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `Data-Tiket-Desain-${select.value}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  showToast("Data detail CSV berhasil diunduh!");
}


const fav = document.querySelector("link[rel*='icon']") || document.createElement("link");
fav.type = "image/png";
fav.rel = "icon";
fav.href = "logo2.png?v=" + Date.now();
document.head.appendChild(fav);


let chatMessages = [];
let chatSyncInterval = null;

function toggleChat() {
  const drawer = document.getElementById("chat-drawer");
  if (!drawer) return;
  const isClosed = drawer.classList.contains("-translate-x-full");
  if (isClosed) {
    drawer.classList.remove("-translate-x-full");
    fetchChatMessages();
    if (!chatSyncInterval) {
      chatSyncInterval = setInterval(fetchChatMessages, 6000); // Auto-cek pesan baru tiap 6 detik saat drawer terbuka
    }
  } else {
    drawer.classList.add("-translate-x-full");
    if (chatSyncInterval) {
      clearInterval(chatSyncInterval);
      chatSyncInterval = null;
    }
  }
}

async function fetchChatMessages() {
  const drawer = document.getElementById("chat-drawer");
  if (!drawer || drawer.classList.contains("-translate-x-full")) return;
  try {
    const res = await fetch(SCRIPT_URL + "?type=chat");
    const data = await res.json();
    // Pastikan balasan benar-benar data chat (memiliki kolom pesan)
    if (Array.isArray(data) && (data.length === 0 || data[0].pesan !== undefined)) {
      if (JSON.stringify(data) !== JSON.stringify(chatMessages)) {
        chatMessages = data;
                  const myName = currentUser ? currentUser.nama : "";
          const lastMsg = data[data.length - 1];
          if (lastMsg && lastMsg.nama !== myName) playSoftDing();

        renderChatMessages();
      }
    }
  } catch (e) {}
}

const CHAT_STICKERS = [
  { emoji: "🫡", label: "Siap Grak!" },
  { emoji: "🔥", label: "Gaspol!" },
  { emoji: "✅", label: "ACC / Aman" },
  { emoji: "🎨", label: "Lagi Desain" },
  { emoji: "🙏", label: "Revisi Dikit" },
  { emoji: "☕", label: "Ngopi Dulu" },
  { emoji: "😱", label: "Deadline!" },
  { emoji: "🎉", label: "Mantap Jiwa" }
];

function openAvatarPreview(nama, role, avatar) {
  const modal = document.getElementById("avatar-preview-modal");
  const img = document.getElementById("preview-avatar-img");
  const init = document.getElementById("preview-avatar-initial");
  document.getElementById("preview-avatar-name").innerText = nama || "User";
  document.getElementById("preview-avatar-role").innerText = role || "-";

  if (avatar && String(avatar).startsWith("data:image")) {
    img.src = avatar;
    img.classList.remove("hidden");
    init.classList.add("hidden");
  } else {
    img.classList.add("hidden");
    init.innerText = (nama || "U").charAt(0).toUpperCase();
    init.classList.remove("hidden");
  }
  modal?.classList.remove("hidden");
}

function closeAvatarPreview() {
  document.getElementById("avatar-preview-modal")?.classList.add("hidden");
}

function toggleStickerPicker() {
  const picker = document.getElementById("sticker-picker");
  if (!picker) return;
  if (picker.innerHTML.trim() === "") {
    CHAT_STICKERS.forEach(s => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-xl p-2 flex flex-col items-center justify-center gap-1 transition";
      btn.innerHTML = `<span class="text-2xl">${s.emoji}</span><span class="text-[9px] text-zinc-400 truncate w-full text-center">${s.label}</span>`;
      btn.onclick = () => {
        picker.classList.add("hidden");
        sendChatPayload("", `STICKER:${s.emoji}|${s.label}`);
      };
      picker.appendChild(btn);
    });
  }
  picker.classList.toggle("hidden");
}

function handleChatImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = "";

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const maxW = 480;
      const scale = img.width > maxW ? maxW / img.width : 1;
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.65);
      sendChatPayload("", dataUrl);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

async function sendChatPayload(pesanText, mediaData = "") {
  if (!currentUser || (!pesanText && !mediaData)) return;
  const myAvatar = currentUser.avatar || "";

  chatMessages.push({
    timestamp: new Date().toISOString(),
    nama: currentUser.nama,
    role: currentUser.role,
    pesan: pesanText,
    avatar: myAvatar,
    media: mediaData
  });
  renderChatMessages();
  const box = document.getElementById("chat-messages");
  if (box) box.scrollTop = box.scrollHeight;

  isSendingChat = true;
  try {
    await fetch(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "chat",
        nama: currentUser.nama,
        role: currentUser.role,
        pesan: pesanText,
        avatar: myAvatar,
        media: mediaData
      })
    });
  } catch (err) {
    showToast("Gagal mengirim pesan.", "error");
  } finally {
    setTimeout(() => { isSendingChat = false; }, 3000);
  }
}

function renderChatMessages() {
  const box = document.getElementById("chat-messages");
  if (!box) return;
  const wasAtBottom = box.scrollHeight - box.scrollTop <= box.clientHeight + 60;
  box.innerHTML = "";

  if (chatMessages.length === 0) {
    box.innerHTML = '<div class="text-center text-zinc-500 py-10">Belum ada pesan. Mulai obrolan tim sekarang!</div>';
    return;
  }

  const myName = currentUser ? currentUser.nama : "";

  chatMessages.forEach(m => {
    const isMe = m.nama === myName;
    const row = document.createElement("div");
    row.className = isMe ? "flex items-end justify-end gap-2" : "flex items-end justify-start gap-2";

    const avatarWrap = document.createElement("button");
    avatarWrap.type = "button";
    avatarWrap.title = "Lihat profil " + m.nama;
    avatarWrap.onclick = (e) => {
      e.stopPropagation();
      openAvatarPreview(m.nama, m.role, m.avatar);
    };
    avatarWrap.className = "w-7 h-7 rounded-full bg-zinc-800 border border-zinc-700 hover:border-indigo-400 flex items-center justify-center overflow-hidden text-[11px] font-bold text-zinc-200 shrink-0 cursor-pointer transition";
    if (m.avatar && String(m.avatar).startsWith("data:image")) {
      const img = document.createElement("img");
      img.src = m.avatar;
      img.className = "w-full h-full object-cover";
      avatarWrap.appendChild(img);
    } else {
      avatarWrap.innerText = (m.nama || "U").charAt(0).toUpperCase();
    }

    const contentCol = document.createElement("div");
    contentCol.className = isMe ? "flex flex-col items-end max-w-[80%]" : "flex flex-col items-start max-w-[80%]";

    const timeStr = m.timestamp ? new Date(m.timestamp).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : "";
    const roleColor = m.role === "ADMIN" ? "text-amber-400" : m.role === "DESIGNER" ? "text-indigo-400" : "text-emerald-400";

    const meta = document.createElement("div");
    meta.className = "text-[10px] text-zinc-400 mb-1 flex items-center gap-1.5 px-1";
    meta.innerHTML = `<span class="font-semibold text-zinc-300">${m.nama}</span><span class="${roleColor} font-bold">${m.role}</span><span>• ${timeStr}</span>`;
    contentCol.appendChild(meta);

    if (m.media && String(m.media).startsWith("STICKER:")) {
      const parts = String(m.media).replace("STICKER:", "").split("|");
      const stickerBox = document.createElement("div");
      stickerBox.className = "bg-zinc-900/90 border border-zinc-800 px-4 py-2.5 rounded-2xl flex flex-col items-center gap-1 shadow";
      stickerBox.innerHTML = `<span class="text-4xl leading-none">${parts[0]}</span><span class="text-[10px] font-semibold text-zinc-300">${parts[1] || ""}</span>`;
      contentCol.appendChild(stickerBox);
    } else if (m.media && String(m.media).startsWith("data:image")) {
      const imgBubble = document.createElement("img");
      imgBubble.src = m.media;
      imgBubble.className = "max-w-[200px] max-h-56 rounded-2xl border border-zinc-800 object-cover cursor-pointer hover:opacity-90 transition";
      imgBubble.onclick = () => window.open(m.media, "_blank");
      contentCol.appendChild(imgBubble);
    } else {
      const bubble = document.createElement("div");
      bubble.className = isMe
        ? "bg-indigo-600 text-white px-3.5 py-2 rounded-2xl rounded-br-sm leading-relaxed break-words"
        : "bg-zinc-900 border border-zinc-800 text-zinc-200 px-3.5 py-2 rounded-2xl rounded-bl-sm leading-relaxed break-words";
      bubble.innerText = m.pesan;
      contentCol.appendChild(bubble);
    }

    if (isMe) {
      row.append(contentCol, avatarWrap);
    } else {
      row.append(avatarWrap, contentCol);
    }
    box.appendChild(row);
  });

  if (wasAtBottom) box.scrollTop = box.scrollHeight;
}

const chatFormEl = document.getElementById("chat-form");
if (chatFormEl) {
  chatFormEl.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("chat-input");
    const pesan = input.value.trim();
    if (!pesan) return;
    input.value = "";
    sendChatPayload(pesan, "");
  });
}

function toggleNotifDropdown() {
  const menu = document.getElementById("notif-dropdown-menu");
  if (!menu) return;
  const willOpen = menu.classList.contains("hidden");
  // Tutup dropdown PIC jika sedang terbuka agar tidak bertumpuk
  document.getElementById("pic-dropdown-menu")?.classList.add("hidden");
  if (willOpen) {
    renderNotifications();
    menu.classList.remove("hidden");
  } else {
    menu.classList.add("hidden");
  }
}

function renderNotifications() {
  const badge = document.getElementById("notif-badge");
  const headerCount = document.getElementById("notif-header-count");
  const listEl = document.getElementById("notif-list");
  if (!listEl) return;

  const active = allTickets.filter(t => !isTicketInactive(t.progress));
  const dueTickets = active
    .filter(t => {
      if (t.sisa_hari === "" || t.sisa_hari === undefined || t.sisa_hari === null) return false;
      const cleaned = String(t.sisa_hari).replace(/[^0-9.-]/g, "");
      if (cleaned === "" || isNaN(Number(cleaned))) return false;
      return Number(cleaned) <= 0; // Mencapai batas deadline (0 hari) atau lewat (< 0 hari)
    })
    .sort((a, b) => Number(String(a.sisa_hari).replace(/[^0-9.-]/g, "")) - Number(String(b.sisa_hari).replace(/[^0-9.-]/g, "")));

  if (badge) {
    badge.innerText = dueTickets.length;
    badge.classList.toggle("hidden", dueTickets.length === 0);
  }
  if (headerCount) headerCount.innerText = dueTickets.length + " tiket";

  listEl.innerHTML = "";
  if (dueTickets.length === 0) {
    listEl.innerHTML = '<div class="p-6 text-center text-zinc-500">Aman! Tidak ada tiket yang jatuh tempo hari ini.</div>';
    return;
  }

  dueTickets.forEach(t => {
    const sisaNum = Number(String(t.sisa_hari).replace(/[^0-9.-]/g, ""));
    const statusLabel = sisaNum === 0 ? "Hari Ini (0 Hari)" : `Lewat ${Math.abs(sisaNum)} Hari`;

    const item = document.createElement("div");
    item.className = "p-3.5 hover:bg-zinc-800/70 cursor-pointer transition space-y-1.5";
    item.onclick = () => {
      document.getElementById("notif-dropdown-menu").classList.add("hidden");
      openBriefModal(t.ticket_id);
    };

    item.innerHTML = `
      <div class="flex items-center justify-between gap-2">
        <span class="font-mono font-bold text-indigo-400">${t.ticket_id}</span>
        <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30">${statusLabel}</span>
      </div>
      <div class="text-zinc-200 font-semibold truncate">${t.divisi || "-"} • <span class="font-normal text-zinc-300">${t.jenis_konten || "-"}</span></div>
      <div class="text-[11px] text-zinc-400 flex items-center justify-between">
        <span>PIC: <strong class="text-zinc-200">${t.pic || "Belum Di-assign"}</strong></span>
        <span class="text-zinc-500">Klik detail ↗</span>
      </div>
    `;
    listEl.appendChild(item);
  });
}

// Tutup dropdown notifikasi otomatis jika klik di luar area lonceng
document.addEventListener("click", (e) => {
  const menu = document.getElementById("notif-dropdown-menu");
  const btn = document.getElementById("notif-btn");
  if (menu && !menu.classList.contains("hidden") && !menu.contains(e.target) && !btn.contains(e.target)) {
    menu.classList.add("hidden");
  }
});


// Tutup sidebar Insights & Chat otomatis saat klik di luar area panel
document.addEventListener("click", (e) => {
  // 1. Cek Sidebar Kanan (Insights)
  const insightsDrawer = document.getElementById("insights-drawer");
  const insightsBtn = document.getElementById("insights-tab-btn");
  if (insightsDrawer && !insightsDrawer.classList.contains("translate-x-full")) {
    if (!insightsDrawer.contains(e.target) && (!insightsBtn || !insightsBtn.contains(e.target))) {
      insightsDrawer.classList.add("translate-x-full");
    }
  }

  // 2. Cek Sidebar Kiri (Global Chat)
  const chatDrawer = document.getElementById("chat-drawer");
  const chatBtn = document.getElementById("chat-tab-btn");
  if (chatDrawer && !chatDrawer.classList.contains("-translate-x-full")) {
    if (!chatDrawer.contains(e.target) && (!chatBtn || !chatBtn.contains(e.target))) {
      toggleChat();
    }
  }
});


let todayPrayerTimes = null;
let lastTriggeredPrayer = "";
let isAdzanMuted = localStorage.getItem("designhub_adzan_muted") === "true";

function updateAdzanMuteUI() {
  const btn = document.getElementById("adzan-mute-btn");
  if (btn) btn.innerText = isAdzanMuted ? "🔇" : "🔊";
}

function toggleAdzanMute() {
  isAdzanMuted = !isAdzanMuted;
  localStorage.setItem("designhub_adzan_muted", isAdzanMuted);
  updateAdzanMuteUI();
  if (isAdzanMuted) {
    stopAdzanAudio();
    showToast("Suara adzan otomatis dimatikan.");
  } else {
    // Pancing izin audio browser saat user klik tombol unmute
    const audio = document.getElementById("adzan-audio");
    if (audio) {
      audio.play().then(() => { audio.pause(); audio.currentTime = 0; }).catch(() => {});
    }
    showToast("Suara adzan otomatis aktif!");
  }
}

function stopAdzanAudio() {
  const audio = document.getElementById("adzan-audio");
  if (audio) {
    audio.pause();
    audio.currentTime = 0;
  }
}

function closePrayerModal() {
  stopAdzanAudio();
  document.getElementById("prayer-modal")?.classList.add("hidden");
}

// Ambil jadwal salat harian Kemenag RI (ID 1108 = Kota Tangerang / 1301 = DKI Jakarta)
async function initPrayerSchedule() {
  updateAdzanMuteUI();
  try {
    const now = new Date();
    const d = String(now.getDate()).padStart(2, "0");
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const y = now.getFullYear();
    const host = ["https://", "api.", "aladhan.", "com"].join("");
    const res = await fetch(host + "/v1/timingsByCity/" + d + "-" + m + "-" + y + "?city=Tangerang&country=Indonesia&method=20");
    const json = await res.json();
    if (json && json.data && json.data.timings) {
      const t = json.data.timings;
      todayPrayerTimes = {
        subuh: t.Fajr.slice(0, 5),
        dzuhur: t.Dhuhr.slice(0, 5),
        ashar: t.Asr.slice(0, 5),
        maghrib: t.Maghrib.slice(0, 5),
        isya: t.Isha.slice(0, 5)
      };
      checkPrayerTime();
      setInterval(checkPrayerTime, 15000);
    }
  } catch (e) {
    console.warn("Gagal memuat jadwal salat:", e);
  }
}

function checkPrayerTime() {
  if (!todayPrayerTimes) return;
  const now = new Date();
  const currentHHMM = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
  const todayKey = now.toDateString();

  const list = [
    { name: "Subuh", time: todayPrayerTimes.subuh },
    { name: "Dzuhur", time: todayPrayerTimes.dzuhur },
    { name: "Ashar", time: todayPrayerTimes.ashar },
    { name: "Maghrib", time: todayPrayerTimes.maghrib },
    { name: "Isya", time: todayPrayerTimes.isya }
  ];

  // Tampilkan jadwal salat terdekat berikutnya di widget navbar
  let nextPrayer = list.find(p => p.time > currentHHMM) || list[0];
  const nameEl = document.getElementById("next-prayer-name");
  const timeEl = document.getElementById("next-prayer-time");
  if (nameEl) nameEl.innerText = nextPrayer.name;
  if (timeEl) timeEl.innerText = nextPrayer.time;

  // Cek apakah menit saat ini tepat masuk waktu salat
  const matched = list.find(p => p.time === currentHHMM);
  if (matched && lastTriggeredPrayer !== `${todayKey}-${matched.name}`) {
    lastTriggeredPrayer = `${todayKey}-${matched.name}`;
    triggerAdzanAlert(matched.name);
  }
}

function triggerAdzanAlert(prayerName) {
  const modal = document.getElementById("prayer-modal");
  const title = document.getElementById("prayer-modal-title");
  if (title) title.innerText = "Waktunya Salat " + prayerName;
  if (modal) modal.classList.remove("hidden");

  if (!isAdzanMuted) {
    const audio = document.getElementById("adzan-audio");
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(() => {
        showToast("Waktunya Salat " + prayerName + "! (Klik layar untuk suara)", "success");
      });
    }
  }
}

// Buka kunci izin audio otomatis pada klik pertama user di halaman
document.addEventListener("click", function unlockAudioOnce() {
  const audio = document.getElementById("adzan-audio");
  if (audio && !isAdzanMuted) {
    audio.play().then(() => { audio.pause(); audio.currentTime = 0; }).catch(() => {});
  }
  document.removeEventListener("click", unlockAudioOnce);
});

const adzanEl = document.getElementById("adzan-audio"); if (adzanEl) adzanEl.src = "adzan.mp3";


initPrayerSchedule();

let currentAnnId = null;

function openBroadcastModal() {
  document.getElementById("broadcast-form-modal")?.classList.remove("hidden");
}

function closeBroadcastModal() {
  document.getElementById("broadcast-form-modal")?.classList.add("hidden");
}

function dismissAnnouncement() {
  if (currentAnnId) {
    localStorage.setItem("designhub_seen_ann", currentAnnId);
  }
  document.getElementById("announcement-popup")?.classList.add("hidden");
}

async function checkAnnouncements() {
  if (!currentUser) return;
  try {
    const res = await fetch(SCRIPT_URL + "?type=announcement");
    const data = await res.json();
    if (!data || !data.id) return;

    const seenId = localStorage.getItem("designhub_seen_ann");
    if (seenId === data.id) return; // Sudah pernah dibaca user ini

    if (data.judul === "FORCE_REFRESH") {
      localStorage.setItem("designhub_seen_ann", data.id);
      showToast("Admin memperbarui sistem! Memuat ulang halaman...");
      setTimeout(() => window.location.reload(), 1500);
      return;
    }


    currentAnnId = data.id;
    document.getElementById("ann-title").innerText = data.judul;
    document.getElementById("ann-body").innerText = data.pesan;
    document.getElementById("ann-date").innerText = data.timestamp ? formatCleanDate(data.timestamp) : "Baru saja";

    const imgEl = document.getElementById("ann-img");
    if (data.gambar && data.gambar.trim() !== "") {
imgEl.src = formatBroadcastImgUrl(data.gambar.trim());
      imgEl.classList.remove("hidden");
    } else {
      imgEl.classList.add("hidden");
    }

    document.getElementById("announcement-popup")?.classList.remove("hidden");
  } catch (e) {}
}

function triggerGlobalRefresh() {
  if (!currentUser || currentUser.role !== "ADMIN") return;
  document.getElementById("profile-dropdown")?.classList.add("hidden");
  document.getElementById("force-refresh-modal")?.classList.remove("hidden");
}

function closeForceRefreshModal() {
  document.getElementById("force-refresh-modal")?.classList.add("hidden");
}

async function executeGlobalRefresh() {
  if (!currentUser || currentUser.role !== "ADMIN") return;
  closeForceRefreshModal();

  const ts = String(Date.now());
  localStorage.setItem("designhub_last_force_ts", ts);
  showToast("Mengirim sinyal Hard Refresh ke seluruh user...");

  try {
    const fbRefreshUrl = FIREBASE_CURSOR_URL.replace("/cursors", "/force_refresh.json");
    await fetch(fbRefreshUrl, {
      method: "PUT",
      body: JSON.stringify({ ts: ts, by: currentUser.nama })
    });
    showToast("Sinyal terkirim! Seluruh layar tim langsung Hard Refresh dalam < 3 detik.");
  } catch (e) {
    showToast("Gagal mengirim sinyal refresh.", "error");
  }
}


function formatBroadcastImgUrl(url) {
  if (!url) return "";
  const u = url.trim();
  const gdriveMatch = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([a-zA-Z0-9_-]+)/);
  if (gdriveMatch && gdriveMatch[1]) {
    return ["https://drive.", "https://google.com", gdriveMatch[1], "&sz=w1000"].join("");
  }
  return u;
}

function compressBroadcastFile(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxW = 720;
        const scale = img.width > maxW ? maxW / img.width : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.7));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

const bcFormEl = document.getElementById("broadcast-form");
if (bcFormEl) {
  bcFormEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("bc-submit-btn");
    btn.disabled = true; btn.innerText = "Mengirim Broadcast...";

    const judul = document.getElementById("bc-title").value.trim();
    const pesan = document.getElementById("bc-message").value.trim();
    const fileInp = document.getElementById("bc-file-input");
    let gambar = formatBroadcastImgUrl(document.getElementById("bc-image").value);

    if (fileInp && fileInp.files && fileInp.files[0]) {
      gambar = await compressBroadcastFile(fileInp.files[0]);
    }

    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "announcement",
          judul,
          pesan,
          gambar,
          senderNama: currentUser ? currentUser.nama : "Admin",
          senderAvatar: currentUser ? (currentUser.avatar || "") : ""
        })
      });
      bcFormEl.reset();
      closeBroadcastModal();
      showToast("Broadcast berhasil dikirim ke seluruh user!");
      setTimeout(checkAnnouncements, 1500);
    } catch (err) {
      showToast("Gagal mengirim broadcast.", "error");
    } finally {
      btn.disabled = false; btn.innerText = "Kirim Pop-up ke Semua User";
    }
  });
}

// Cek pengumuman baru saat halaman dibuka & setiap 30 detik
setTimeout(checkAnnouncements, 2000);
setInterval(checkAnnouncements, 30000);


function openThemeModal() {
  document.getElementById("theme-modal")?.classList.remove("hidden");
}

function closeThemeModal() {
  document.getElementById("theme-modal")?.classList.add("hidden");
}

function applySavedTheme() {
  const savedImg = localStorage.getItem("designhub_custom_bg");
  const savedDim = localStorage.getItem("designhub_custom_dim") || "78";
  const slider = document.getElementById("bg-dim-slider");
  const label = document.getElementById("bg-dim-label");
  if (slider) slider.value = savedDim;
  if (label) label.innerText = savedDim + "%";

  if (savedImg) {
    const opacity = (Number(savedDim) / 100).toFixed(2);
    document.body.style.backgroundImage = `linear-gradient(rgba(9, 9, 11, ${opacity}), rgba(9, 9, 11, ${opacity})), url("${savedImg}")`;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
    document.body.style.backgroundAttachment = "fixed";
  } else {
    document.body.style.backgroundImage = "";
  }
}

function updateBgDim(val) {
  localStorage.setItem("designhub_custom_dim", val);
  applySavedTheme();
}

function handleBgUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const maxW = 1920;
      const scale = img.width > maxW ? maxW / img.width : 1;
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.8);
      try {
        localStorage.setItem("designhub_custom_bg", compressedDataUrl);
        applySavedTheme();
        showToast("Wallpaper pribadi berhasil diterapkan!");
      } catch (err) {
        showToast("Ukuran foto terlalu besar, pilih foto lain.", "error");
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function resetCustomBg() {
  localStorage.removeItem("designhub_custom_bg");
  localStorage.removeItem("designhub_custom_dim");
  const fileInp = document.getElementById("bg-file-input");
  if (fileInp) fileInp.value = "";
  applySavedTheme();
  showToast("Tema dikembalikan ke hitam default.");
}

applySavedTheme();


function toggleProfileMenu() {
  document.getElementById("profile-dropdown")?.classList.toggle("hidden");
}

function handleAvatarUpload(event) {
  const file = event.target.files[0];
  if (!file || !currentUser) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = async () => {
      // Kompres jadi kotak kecil 120x120px agar ringan masuk ke sel Google Sheets
      const canvas = document.createElement("canvas");
      canvas.width = 120;
      canvas.height = 120;
      const ctx = canvas.getContext("2d");
      const size = Math.min(img.width, img.height);
      const sx = (img.width - size) / 2;
      const sy = (img.height - size) / 2;
      ctx.drawImage(img, sx, sy, size, size, 0, 0, 120, 120);

      const avatarBase64 = canvas.toDataURL("image/jpeg", 0.75);
      currentUser.avatar = avatarBase64;

      if (localStorage.getItem("designhub_user")) {
        localStorage.setItem("designhub_user", JSON.stringify(currentUser));
      } else {
        sessionStorage.setItem("designhub_user", JSON.stringify(currentUser));
      }
      applyRolePermissions();
  if (typeof initRobotGuide === "function") initRobotGuide();
      showToast("Menyimpan foto profil...");

      try {
        await fetch(SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            action: "update_avatar",
            username: currentUser.username,
            avatar: avatarBase64
          })
        });
        showToast("Foto profil berhasil diperbarui!");
      } catch (err) {
        showToast("Gagal menyimpan foto profil ke server.", "error");
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}


let isRegisterMode = false;

function toggleAuthMode() {
  isRegisterMode = !isRegisterMode;
  document.getElementById("login-form")?.classList.toggle("hidden", isRegisterMode);
  document.getElementById("register-form")?.classList.toggle("hidden", !isRegisterMode);
  const switchBtn = document.getElementById("auth-switch-btn");
  if (switchBtn) {
    switchBtn.innerText = isRegisterMode ? "Sudah punya akun? Masuk di sini" : "Belum punya akun? Buat akun baru";
  }
}

const regFormEl = document.getElementById("register-form");
if (regFormEl) {
  regFormEl.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = document.getElementById("reg-btn");
    btn.disabled = true; btn.innerText = "Mendaftarkan akun...";
    const nama = document.getElementById("reg-nama").value.trim();
    const username = document.getElementById("reg-user").value.trim();
    const password = document.getElementById("reg-pass").value.trim();

    try {
      const res = await fetch(SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "register", nama, username, password , role: (document.getElementById("reg-role-input")?.value || "REQUESTER"), status: ((document.getElementById("reg-role-input")?.value || "REQUESTER") === "REQUESTER" ? "ACTIVE" : "PENDING"), divisi: (document.getElementById("reg-divisi-select")?.value || "")})
      });
      const data = await res.json();
      if (data.status === "registered") {
        regFormEl.reset();
        toggleAuthMode();
        showToast(data.message, "success");
      } else {
        showToast(data.message || "Gagal mendaftar.", "error");
      }
    } catch (err) {
      showToast("Gagal terhubung ke server.", "error");
    } finally {
      btn.disabled = false; btn.innerText = "Daftar Akun Baru";
    }
  });
}

async function openUsersModal() {
  document.getElementById("users-modal")?.classList.remove("hidden");
  const box = document.getElementById("users-list-container");
  box.innerHTML = '<div class="py-8 text-center text-zinc-500">Memuat daftar akun...</div>';

  try {
    const res = await fetch(SCRIPT_URL + "?type=users");
    const users = await res.json();
    box.innerHTML = "";
    users.forEach(u => {
      const isPending = u.role === "PENDING" || u.role === "";
      const row = document.createElement("div");
      row.className = "py-3 flex items-center justify-between gap-3";
      row.innerHTML = `
        <div class="min-w-0">
          <div class="font-bold text-zinc-100 truncate flex items-center gap-2">
            <span>${u.nama || u.username}</span>
            ${isPending ? '<span class="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">Menunggu Role</span>' : ''}
          </div>
          <div class="text-[11px] text-zinc-400 font-mono">@${u.username}</div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <select id="role-sel-${u.username}" class="bg-zinc-950 border border-zinc-700 text-zinc-200 rounded-lg px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none">
            <option value="PENDING" ${u.role === "PENDING" ? "selected" : ""}>PENDING (Nonaktif)</option>
            <option value="REQUESTER" ${u.role === "REQUESTER" ? "selected" : ""}>REQUESTER</option>
            <option value="DESIGNER" ${u.role === "DESIGNER" ? "selected" : ""}>DESIGNER</option>
            <option value="ADMIN" ${u.role === "ADMIN" ? "selected" : ""}>ADMIN</option>
          </select>
        <select onchange="assignUserPicBoard('${u.username}', this.value)" title="Tautkan ke Nama PIC di Board" class="bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-indigo-300 focus:border-indigo-500 focus:outline-none">
          <option value="">-- PIC Board --</option>
          ${getAllBoardPicNames().map(p => `<option value="${p}" ${(u.picBoard || "").toUpperCase() === p.toUpperCase() ? "selected" : ""}>${p}</option>`).join("")}
        </select>
          <button onclick="saveUserRole('${u.username}', this)" class="bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg font-semibold transition">Simpan</button>
        </div>
      `;
      box.appendChild(row);
    });
  } catch (e) {
    box.innerHTML = '<div class="py-8 text-center text-rose-400">Gagal memuat daftar akun.</div>';
  }
}

function closeUsersModal() {
  document.getElementById("users-modal")?.classList.add("hidden");
}

async function saveUserRole(username, btn) {
  const sel = document.getElementById("role-sel-" + username);
  if (!sel) return;
  const newRole = sel.value;
  btn.disabled = true; btn.innerText = "...";
  try {
    await fetch(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "update_role", username, role: newRole })
    });
    showToast(`Role @${username} diubah menjadi ${newRole}!`);
    setTimeout(openUsersModal, 800);
  } catch (e) {
    showToast("Gagal mengubah role.", "error");
    btn.disabled = false; btn.innerText = "Simpan";
  }
}


function openSettingsModal() {
  document.getElementById("profile-dropdown")?.classList.add("hidden");
  if (currentUser) {
    document.getElementById("set-username-badge").innerText = "@" + currentUser.username;
    const oldPassInp = document.getElementById("set-old-pass");
    if (oldPassInp) {
      oldPassInp.type = "password";
      oldPassInp.value = currentUser.password || "••••••••";
    }
  }
  document.getElementById("settings-modal")?.classList.remove("hidden");
}

function closeSettingsModal() {
  document.getElementById("settings-modal")?.classList.add("hidden");
}

function toggleShowOldPass() {
  const inp = document.getElementById("set-old-pass");
  if (!inp) return;
  inp.type = inp.type === "password" ? "text" : "password";
}

const changePassForm = document.getElementById("change-pass-form");
if (changePassForm) {
  changePassForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    const newPass = document.getElementById("set-new-pass").value.trim();
    if (!newPass) return;

    const btn = document.getElementById("save-pass-btn");
    btn.disabled = true; btn.innerText = "Menyimpan password...";

    try {
      await fetch(SCRIPT_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "change_password",
          username: currentUser.username,
          newPassword: newPass
        })
      });
      currentUser.password = newPass;
      if (localStorage.getItem("designhub_user")) {
        localStorage.setItem("designhub_user", JSON.stringify(currentUser));
      } else {
        sessionStorage.setItem("designhub_user", JSON.stringify(currentUser));
      }
      document.getElementById("set-old-pass").value = newPass;
      document.getElementById("set-new-pass").value = "";
      showToast("Password berhasil diperbarui!");
    } catch (err) {
      showToast("Gagal mengubah password.", "error");
    } finally {
      btn.disabled = false; btn.innerText = "Simpan Password Baru";
    }
  });
}

function setAccentColor(hex) {
  localStorage.setItem("designhub_accent_color", hex);
  applySavedAccent();
}

function applySavedAccent() {
  const hex = localStorage.getItem("designhub_accent_color") || "#D97706";
  const picker = document.getElementById("accent-color-picker");
  if (picker) picker.value = hex;

  let styleTag = document.getElementById("dynamic-accent-style");
  if (!styleTag) {
    styleTag = document.createElement("style");
    styleTag.id = "dynamic-accent-style";
    document.head.appendChild(styleTag);
  }

  if (hex === "#D97706") {
    styleTag.innerHTML = "";
    return;
  }

  styleTag.innerHTML = `
    .bg-indigo-600 { background-color: ${hex} !important; }
    .hover\\:bg-indigo-500:hover, .hover\\:bg-indigo-600:hover { background-color: ${hex} !important; filter: brightness(1.12); }
    .text-indigo-400, .text-indigo-300 { color: ${hex} !important; filter: brightness(1.25); }
    .border-indigo-500, .focus\\:border-indigo-500:focus { border-color: ${hex} !important; }
    .bg-indigo-600\\/20, .bg-indigo-500\\/20 { background-color: ${hex}33 !important; }
  `;
}

function resetCustomThemeAll() {
  localStorage.removeItem("designhub_accent_color");
  resetCustomBg();
  applySavedAccent();
  showToast("Warna & wallpaper dikembalikan ke default!");
}

applySavedAccent();



let isNotifSoundOn = localStorage.getItem("designhub_notif_sound") !== "false"; // Default aktif

function playSoftDing() {
  if (!isNotifSoundOn) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime); // Nada A5 jernih
    osc.frequency.exponentialRampToValueAtTime(1174.66, ctx.currentTime + 0.12); // Naik ke D6
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch (e) {}
}

function toggleNotifSound(checked) {
  isNotifSoundOn = checked;
  localStorage.setItem("designhub_notif_sound", checked);
  if (checked) {
    playSoftDing(); // Langsung tes bunyi "ding" saat dinyalakan
    showToast("Suara notifikasi tiket & chat aktif!");
  } else {
    showToast("Suara notifikasi dimatikan.");
  }
}

const soundToggleEl = document.getElementById("notif-sound-toggle");
if (soundToggleEl) soundToggleEl.checked = isNotifSoundOn;






let breakConfettiTimer = null;

function spawnBreakConfetti() {
  const layer = document.getElementById("break-confetti-layer");
  if (!layer) return;
  const el = document.createElement("div");
  el.className = "confetti-text-item";
  el.innerText = "ISTIRAHATTT🎉🥳";
  el.style.left = Math.random() * 82 + "vw";
  const duration = 2.8 + Math.random() * 2.2;
  el.style.animationDuration = duration + "s";
  const colors = ["#fbbf24", "#f43f5e", "#34d399", "#FBBF24", "#FDE68A"];
  el.style.color = colors[Math.floor(Math.random() * colors.length)];
  layer.appendChild(el);
  setTimeout(() => el.remove(), duration * 1000);
}

function unmuteBreakVideo() {
  const vid = document.getElementById("break-video");
  const btn = document.getElementById("break-unmute-btn");
  if (vid) {
    vid.muted = false;
    vid.play().catch(() => {});
  }
  if (btn) btn.classList.add("hidden");
}

function checkBreakLockout() {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  // Aktif dari pukul 11:50 sampai 11:59 (tepat 12:00 otomatis tertutup)
  const isBreakTime = (h === 11 && m >= 57 && m <= 59);

  const modal = document.getElementById("break-lock-modal");
  const vid = document.getElementById("break-video");
  const unmuteBtn = document.getElementById("break-unmute-btn");
  if (!modal) return;

  if (isBreakTime) {
    if (modal.classList.contains("hidden")) {
      modal.classList.remove("hidden");
      if (vid) {
        vid.currentTime = 0;
        vid.muted = false;
        vid.play().catch(() => {
          // Jika browser memblokir autoplay bersuara, putar muted dulu & tampilkan tombol Nyalakan Suara
          vid.muted = true;
          vid.play().catch(() => {});
          if (unmuteBtn) unmuteBtn.classList.remove("hidden");
        });
      }
      if (!breakConfettiTimer) {
        for (let i = 0; i < 8; i++) setTimeout(spawnBreakConfetti, i * 200);
        breakConfettiTimer = setInterval(spawnBreakConfetti, 350);
      }
    }
  } else {
    if (!modal.classList.contains("hidden")) {
      modal.classList.add("hidden");
      if (vid) {
        vid.pause();
        vid.currentTime = 0;
      }
      if (breakConfettiTimer) {
        clearInterval(breakConfettiTimer);
        breakConfettiTimer = null;
      }
      const layer = document.getElementById("break-confetti-layer");
      if (layer) layer.innerHTML = "";
    }
  }
}

setInterval(checkBreakLockout, 1000);
checkBreakLockout();


const APP_VERSION = "1.0.0";

async function checkAppUpdate() {
  try {
    const res = await fetch("version.json?t=" + Date.now(), { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    if (data && data.version && data.version !== APP_VERSION) {
      showToast("Update sistem baru tersedia! Memuat ulang otomatis...");
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    }
  } catch (e) {}
}

setInterval(checkAppUpdate, 30000);

applyRolePermissions();
  if (typeof initRobotGuide === "function") initRobotGuide();

document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "a") {
    const briefEl = document.getElementById("modal-brief");
    const briefModal = briefEl ? briefEl.closest(".fixed") : null;
    if (briefEl && briefModal && !briefModal.classList.contains("hidden")) {
      e.preventDefault();
      const range = document.createRange();
      range.selectNodeContents(briefEl);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }
});





async function checkFirebaseForceRefresh() {
  if (!currentUser || typeof FIREBASE_CURSOR_URL === "undefined") return;
  try {
    const fbRefreshUrl = FIREBASE_CURSOR_URL.replace("/cursors", "/force_refresh.json");
    const res = await fetch(fbRefreshUrl + "?t=" + Date.now(), { cache: "no-store" });
    const data = await res.json();
    if (!data || !data.ts) return;

    const serverTs = String(data.ts);
    const lastSeenTs = localStorage.getItem("designhub_last_force_ts");

    if (!lastSeenTs) {
      localStorage.setItem("designhub_last_force_ts", serverTs);
      return;
    }

    if (lastSeenTs !== serverTs) {
      localStorage.setItem("designhub_last_force_ts", serverTs);
      showToast("Admin memperbarui sistem! Melakukan Hard Refresh...");
      setTimeout(() => {
        window.location.replace(window.location.pathname + "?v=" + Date.now());
      }, 800);
    }
  } catch (e) {}
}
setInterval(checkFirebaseForceRefresh, 2500);

const FIREBASE_CURSOR_URL = ["https://", "designhub-cursor-default-rtdb.", "asia-southeast1.", "firebasedatabase.app/cursors"].join("");
let lastCursorSent = 0;

function getCurrentViewSignature() {
  const isDashboardVisible = !document.getElementById("view-dashboard")?.classList.contains("hidden");
  if (!isDashboardVisible) {
    if (!document.getElementById("view-report")?.classList.contains("hidden")) return "v4|report|REPORT";
    return "v4|form|FORM";
  }

  let picVal = typeof selectedPic !== "undefined" && selectedPic ? String(selectedPic) : "";
  if (!picVal || picVal === "ALL" || picVal === "Semua PIC") {
    const lbl = document.getElementById("pic-selected-label")?.innerText || "";
    const cleaned = lbl.replace(/^PIC:s*/i, "").replace(/s*(d+)s*$/, "").trim();
    picVal = (!cleaned || /^semua pic$/i.test(cleaned)) ? "SEMUA PIC" : cleaned;
  }
  const tabVal = typeof currentTab !== "undefined" && currentTab ? String(currentTab) : (typeof activeFilter !== "undefined" ? String(activeFilter) : "ALL");
  return "v4|dashboard|" + tabVal.toUpperCase() + "|" + picVal.trim().toUpperCase();
}

function getCursorColor(str) {
  const palette = ["#ec4899", "#f59e0b", "#10b981", "#06b6d4", "#8b5cf6", "#f43f5e"];
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return palette[Math.abs(hash) % palette.length];
}

document.addEventListener("mousemove", (e) => {
  if (!currentUser || !["ADMIN", "DESIGNER"].includes(currentUser.role)) return;
  const now = Date.now();
  if (now - lastCursorSent < 120) return;
  lastCursorSent = now;

  const mainEl = document.querySelector("main") || document.body;
  const rect = mainEl.getBoundingClientRect();
  const relX = Math.round(e.clientX - rect.left);
  const relY = Math.round(e.clientY - rect.top);
  const safeId = currentUser.username.replace(/[^a-zA-Z0-9_-]/g, "_");

  fetch(FIREBASE_CURSOR_URL + "/" + safeId + ".json", {
    method: "PUT",
    body: JSON.stringify({
      nama: currentUser.nama,
      role: currentUser.role,
      sig: getCurrentViewSignature(),
      x: relX,
      y: relY,
      updatedAt: now
    })
  }).catch(() => {});
});

window.addEventListener("beforeunload", () => {
  if (!currentUser || !["ADMIN", "DESIGNER"].includes(currentUser.role)) return;
  const safeId = currentUser.username.replace(/[^a-zA-Z0-9_-]/g, "_");
  navigator.sendBeacon(FIREBASE_CURSOR_URL + "/" + safeId + ".json?x-http-method-override=DELETE");
});

async function pollLiveCursors() {
  const layer = document.getElementById("live-cursors-layer");
  if (!layer || !currentUser || !["ADMIN", "DESIGNER"].includes(currentUser.role)) return;

  try {
    const res = await fetch(FIREBASE_CURSOR_URL + ".json");
    const data = await res.json();
    if (!data) { layer.innerHTML = ""; return; }

    const now = Date.now();
    const mySafeId = currentUser.username.replace(/[^a-zA-Z0-9_-]/g, "_");
    const mySig = getCurrentViewSignature();
    const mainEl = document.querySelector("main") || document.body;
    const rect = mainEl.getBoundingClientRect();
    const offsetLeft = rect.left + window.scrollX;
    const offsetTop = rect.top + window.scrollY;
    const activeIds = new Set();

    Object.entries(data).forEach(([id, c]) => {
      if (id === mySafeId || !c || !["ADMIN", "DESIGNER"].includes(c.role)) return;
      if (now - (c.updatedAt || 0) > 2500) return;
      // Hanya tampilkan jika c.sig ada DAN sama persis dengan mySig
      if (!c.sig || c.sig !== mySig) return;

      activeIds.add(id);
      let el = document.getElementById("cursor-" + id);
      if (!el) {
        const color = getCursorColor(c.nama || id);
        el = document.createElement("div");
        el.id = "cursor-" + id;
        el.className = "absolute transition-all duration-150 ease-out flex items-start gap-1 opacity-75 pointer-events-none";
        el.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="${color}" stroke="#09090b" stroke-width="1.5">
            <path d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 0 1 .35-.15h6.87a.5.5 0 0 0 .35-.85L6.35 2.85a.5.5 0 0 0-.85.35Z"/>
          </svg>
          <span style="background-color:${color}" class="text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg whitespace-nowrap mt-2.5">${c.nama}</span>
        `;
        layer.appendChild(el);
      }
      el.style.left = (offsetLeft + Number(c.x)) + "px";
      el.style.top = (offsetTop + Number(c.y)) + "px";
    });

    Array.from(layer.children).forEach(child => {
      const cid = child.id.replace("cursor-", "");
      if (!activeIds.has(cid)) child.remove();
    });
  } catch (e) {}
}

setInterval(pollLiveCursors, 250);

async function updateMyPresence() {
  if (!currentUser || typeof FIREBASE_CURSOR_URL === "undefined") return;
  const safeId = currentUser.username.replace(/[^a-zA-Z0-9_-]/g, "_");
  const fbOnlineUrl = FIREBASE_CURSOR_URL.replace("/cursors", "/online/" + safeId + ".json");
  try {
    await fetch(fbOnlineUrl, {
      method: "PUT",
      body: JSON.stringify({
        nama: currentUser.nama,
        role: currentUser.role,
        avatar: currentUser.avatar || "",
        lastSeen: Date.now()
      })
    });
  } catch (e) {}
}

window.addEventListener("beforeunload", () => {
  if (!currentUser || typeof FIREBASE_CURSOR_URL === "undefined") return;
  const safeId = currentUser.username.replace(/[^a-zA-Z0-9_-]/g, "_");
  const fbOnlineUrl = FIREBASE_CURSOR_URL.replace("/cursors", "/online/" + safeId + ".json?x-http-method-override=DELETE");
  navigator.sendBeacon(fbOnlineUrl);
});

async function pollOnlineUsers() {
  const dock = document.getElementById("online-users-dock");
  if (!dock || !currentUser || typeof FIREBASE_CURSOR_URL === "undefined") return;

  try {
    const fbOnlineListUrl = FIREBASE_CURSOR_URL.replace("/cursors", "/online.json");
    const res = await fetch(fbOnlineListUrl);
    const data = await res.json();
    if (!data) { dock.innerHTML = ""; return; }

    const now = Date.now();
    const activeUsers = Object.values(data).filter(u => u && (now - (u.lastSeen || 0) < 25000));

    dock.innerHTML = "";
    activeUsers.forEach(u => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.onclick = () => openAvatarPreview(u.nama, u.role, u.avatar);
      btn.className = "group relative w-8 h-8 rounded-full bg-zinc-900 border border-zinc-700 hover:border-emerald-400 flex items-center justify-center shadow-lg transition hover:scale-110 cursor-pointer";

      const roleBadgeColor = u.role === "ADMIN" ? "text-amber-400" : u.role === "DESIGNER" ? "text-indigo-400" : "text-emerald-400";
      const avatarContent = (u.avatar && String(u.avatar).startsWith("data:image"))
        ? `<img src="${u.avatar}" class="w-full h-full object-cover rounded-full">`
        : `<span class="text-[11px] font-bold text-zinc-200">${(u.nama || "U").charAt(0).toUpperCase()}</span>`;

      btn.innerHTML = `
        ${avatarContent}
        <span class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-zinc-950"></span>
        <div class="hidden group-hover:flex flex-col items-start absolute left-10 top-1/2 -translate-y-1/2 bg-zinc-900/95 border border-zinc-700 px-3 py-1.5 rounded-xl shadow-2xl whitespace-nowrap z-50 pointer-events-none">
          <span class="text-xs font-bold text-zinc-100">${u.nama}</span>
          <span class="text-[10px] font-bold ${roleBadgeColor}">${u.role} • Online</span>
        </div>
      `;
      dock.appendChild(btn);
    });
  } catch (e) {}
}

setInterval(() => { updateMyPresence(); pollOnlineUsers(); }, 8000);
setTimeout(() => { updateMyPresence(); pollOnlineUsers(); }, 1500);


let pulangConfettiTimer = null;

function spawnPulangConfetti() {
  const layer = document.getElementById("pulang-confetti-layer");
  if (!layer) return;
  const el = document.createElement("div");
  el.className = "confetti-text-item";
  el.innerText = "WAKTUNYA PULANGGG🎉🏠";
  el.style.left = Math.random() * 78 + "vw";
  const duration = 2.8 + Math.random() * 2.2;
  el.style.animationDuration = duration + "s";
  const colors = ["#34d399", "#fbbf24", "#FDE68A", "#f43f5e", "#a78bfa"];
  el.style.color = colors[Math.floor(Math.random() * colors.length)];
  layer.appendChild(el);
  setTimeout(() => el.remove(), duration * 1000);
}

function unmutePulangVideo() {
  const vid = document.getElementById("pulang-video");
  const btn = document.getElementById("pulang-unmute-btn");
  if (vid) {
    vid.muted = false;
    vid.play().catch(() => {});
  }
  if (btn) btn.classList.add("hidden");
}

function checkPulangLockout() {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  // Aktif dari pukul 16:55 sampai 16:59 (tepat 17:00 otomatis tertutup)
  const isPulangTime = (h === 16 && m >= 55 && m <= 59);

  const modal = document.getElementById("pulang-lock-modal");
  const vid = document.getElementById("pulang-video");
  const unmuteBtn = document.getElementById("pulang-unmute-btn");
  if (!modal) return;

  if (isPulangTime) {
    if (modal.classList.contains("hidden")) {
      modal.classList.remove("hidden");
      if (vid) {
        vid.currentTime = 0;
        vid.muted = false;
        vid.play().catch(() => {
          vid.muted = true;
          vid.play().catch(() => {});
          if (unmuteBtn) unmuteBtn.classList.remove("hidden");
        });
      }
      if (!pulangConfettiTimer) {
        for (let i = 0; i < 8; i++) setTimeout(spawnPulangConfetti, i * 200);
        pulangConfettiTimer = setInterval(spawnPulangConfetti, 350);
      }
    }
  } else {
    if (!modal.classList.contains("hidden")) {
      modal.classList.add("hidden");
      if (vid) {
        vid.pause();
        vid.currentTime = 0;
      }
      if (pulangConfettiTimer) {
        clearInterval(pulangConfettiTimer);
        pulangConfettiTimer = null;
      }
      const layer = document.getElementById("pulang-confetti-layer");
      if (layer) layer.innerHTML = "";
    }
  }
}

setInterval(checkPulangLockout, 1000);
checkPulangLockout();


async function verifyMyAccountStatus() {
  if (!currentUser || !currentUser.username) return;
  try {
    const res = await fetch(SCRIPT_URL + "?type=check_user&username=" + encodeURIComponent(currentUser.username) + "&t=" + Date.now());
    const data = await res.json();
    if (data.status === "ok" && ["PENDING", "NONAKTIF"].includes(data.role)) {
      alert("Akses akun Anda telah dinonaktifkan atau dikembalikan ke status PENDING oleh Admin.");
      logoutUser();
      return;
    }
    // Jika role diubah (misal DESIGNER <-> ADMIN), perbarui sesi secara otomatis
    if (data.status === "ok" && typeof data.picBoard === "string" && data.picBoard !== (currentUser.picBoard || "")) {
      currentUser.picBoard = data.picBoard;
      if (localStorage.getItem("designhub_user")) localStorage.setItem("designhub_user", JSON.stringify(currentUser));
      if (sessionStorage.getItem("designhub_user")) sessionStorage.setItem("designhub_user", JSON.stringify(currentUser));
      if (typeof initRobotGuide === "function") initRobotGuide();
    }
    if (data.status === "ok" && data.role && data.role !== currentUser.role) {
      currentUser.role = data.role;
      if (localStorage.getItem("designhub_user")) localStorage.setItem("designhub_user", JSON.stringify(currentUser));
      if (sessionStorage.getItem("designhub_user")) sessionStorage.setItem("designhub_user", JSON.stringify(currentUser));
      applyRolePermissions();
  if (typeof initRobotGuide === "function") initRobotGuide();
      showToast("Role akun Anda diperbarui menjadi: " + data.role);
    }
  } catch (e) {}
}

setInterval(verifyMyAccountStatus, 15000);
setTimeout(verifyMyAccountStatus, 2000);


const folderPreviewCache = {};

function resolvePreviewTarget(rawUrl) {
  if (!rawUrl) return null;
  const u = rawUrl.trim();
  const folderMatch = u.match(/drive\.google\.com\/(?:drive\/(?:u\/\d+\/)?folders\/)([a-zA-Z0-9_-]+)/);
  if (folderMatch && folderMatch[1]) {
    return { type: "folder", folderId: folderMatch[1] };
  }
  const fileMatch = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?id=)([a-zA-Z0-9_-]+)/);
  if (fileMatch && fileMatch[1]) {
    return { type: "image", url: ["https://drive.", "https://google.com", fileMatch[1], "&sz=w600"].join("") };
  }
  if (/\.(jpe?g|png|webp|gif|svg)(\?.*)?$/i.test(u) || u.startsWith("data:image")) {
    return { type: "image", url: u };
  }
  return { type: "web" };
}

let activeHoverAnchor = null;

document.addEventListener("mouseover", async (e) => {
  const anchor = e.target.closest("a[href]");
  if (!anchor) return;
  const label = (anchor.innerText || "").trim();
  if (!/Asset Foto|Referensi/i.test(label)) return;

  const href = anchor.getAttribute("href");
  if (!href || href === "#" || href.startsWith("javascript")) return;

  activeHoverAnchor = anchor;
  const card = document.getElementById("link-hover-preview");
  const img = document.getElementById("link-hover-img");
  const spinner = document.getElementById("link-hover-spinner");
  const fallback = document.getElementById("link-hover-fallback");
  const fbTitle = document.getElementById("link-hover-fallback-title");
  if (!card || !img || !spinner || !fallback) return;

  img.classList.add("hidden");
  fallback.classList.add("hidden");
  spinner.innerText = "Mengintip isi link...";
  spinner.classList.remove("hidden");
  card.classList.remove("hidden");

  const rect = anchor.getBoundingClientRect();
  card.style.top = (rect.top > 230 ? rect.top - 215 : rect.bottom + 8) + "px";
  card.style.left = Math.min(Math.max(12, rect.left), window.innerWidth - 280) + "px";

  const target = resolvePreviewTarget(href);

  // 1. Jika Folder Google Drive -> minta thumbnail foto pertama via Apps Script
  if (target && target.type === "folder") {
    const fId = target.folderId;
    if (!folderPreviewCache[fId]) {
      try {
        const res = await fetch(SCRIPT_URL + "?type=folder_preview&folderId=" + encodeURIComponent(fId));
        folderPreviewCache[fId] = await res.json();
      } catch (err) {
        folderPreviewCache[fId] = { status: "error" };
      }
    }
    if (activeHoverAnchor !== anchor) return;
    const info = folderPreviewCache[fId];
    if (info && info.status === "ok" && info.thumb) {
      spinner.classList.add("hidden");
      img.onload = () => {
        if (activeHoverAnchor !== anchor) return;
        img.classList.remove("hidden");
        const h = card.offsetHeight || 190;
        card.style.top = (rect.top > h + 16 ? rect.top - h - 8 : rect.bottom + 8) + "px";
      };
      img.src = info.thumb;
      return;
    } else {
      spinner.classList.add("hidden");
      if (fbTitle) fbTitle.innerText = (info && info.folderName) ? `📁 ${info.folderName} (${info.total || 0} file)` : "📁 Folder Google Drive (Privat)";
      fallback.classList.remove("hidden");
      card.style.top = (rect.top > 85 ? rect.top - 68 : rect.bottom + 8) + "px";
      return;
    }
  }

  // 2. Jika Tautan Web Biasa
  if (!target || target.type !== "image") {
    spinner.classList.add("hidden");
    if (fbTitle) fbTitle.innerText = "🔗 Tautan Referensi Web";
    fallback.classList.remove("hidden");
    card.style.top = (rect.top > 85 ? rect.top - 68 : rect.bottom + 8) + "px";
    return;
  }

  // 3. Jika File Gambar Langsung
  img.onload = () => {
    if (activeHoverAnchor !== anchor) return;
    spinner.classList.add("hidden");
    img.classList.remove("hidden");
    const h = card.offsetHeight || 190;
    card.style.top = (rect.top > h + 16 ? rect.top - h - 8 : rect.bottom + 8) + "px";
  };
  img.onerror = () => {
    if (activeHoverAnchor !== anchor) return;
    spinner.classList.add("hidden");
    if (fbTitle) fbTitle.innerText = "🔒 File Drive Privat / Link Web";
    fallback.classList.remove("hidden");
  };
  img.src = target.url;
});

document.addEventListener("mouseout", (e) => {
  if (!activeHoverAnchor) return;
  const related = e.relatedTarget;
  if (related && activeHoverAnchor.contains(related)) return;
  if (e.target.closest("a[href]") === activeHoverAnchor) {
    activeHoverAnchor = null;
    document.getElementById("link-hover-preview")?.classList.add("hidden");
  }
});


function initRobotGuide() {
  const widget = document.getElementById("ai-guide-widget");
  const textEl = document.getElementById("ai-guide-text");
  const actionsEl = document.getElementById("ai-guide-actions");
  const bubbleEl = document.getElementById("ai-guide-bubble");
  if (!widget || !textEl || !actionsEl) return;

  if (!currentUser) {
    widget.classList.add("hidden");
    return;
  }

  const hour = new Date().getHours();
  const greeting = hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 18 ? "Selamat sore" : "Selamat malam";
  const displayName = currentUser.nama || currentUser.username || "User";
  const myPic = (currentUser.picBoard || currentUser.nama || "").trim().toUpperCase();
  const todayStr = new Date().toLocaleDateString("id-ID");

  let briefingNote = "ada yang bisa dibantu hari ini? 👋";

  if ((currentUser.role === "DESIGNER" || currentUser.role === "ADMIN") && Array.isArray(allTickets) && myPic) {
    const myActive = allTickets.filter(t => {
      const inactive = typeof isTicketInactive === "function" ? isTicketInactive(t.progress) : false;
      return !inactive && String(t.pic || "").trim().toUpperCase() === myPic;
    });
    const highCount = myActive.filter(t => String(t.urgency || t.prioritas || "").trim().toUpperCase() === "HIGH").length;
    const revCount = myActive.filter(t => /revisi/i.test(String(t.progress || ""))).length;
    const dlTodayCount = myActive.filter(t => {
      const dl = String(t.deadline || "");
      return dl && (dl.includes(todayStr.split(" ")[0]) || /hari ini|today|0 hari/i.test(String(t.sisa_hari || "")));
    }).length;

    if (myActive.length > 0) {
      let highlights = [];
      if (highCount > 0) highlights.push(`<strong class="text-rose-400">${highCount} High</strong>`);
      if (revCount > 0) highlights.push(`<strong class="text-amber-300">${revCount} Revisi</strong>`);
      if (dlTodayCount > 0) highlights.push(`<strong class="text-sky-400">${dlTodayCount} DL hari ini</strong>`);
      const detailStr = highlights.length > 0 ? ` (${highlights.join(", ")})` : "";
      briefingNote = `hari ini kamu pegang <strong class="text-amber-400">${myActive.length} tiket aktif</strong>${detailStr}. Fokus mana dulu nih? 🚀`;
    } else {
      briefingNote = `antrean aktifmu lagi kosong nih. Siap bantu tiket tim lainnya? ✨`;
    }
  } else if (currentUser.role === "REQUESTER" && Array.isArray(allTickets)) {
    const myReqs = allTickets.filter(t => String(t.email || t.pemohon || "").toLowerCase().includes(displayName.toLowerCase()));
    const activeReqs = myReqs.filter(t => !(typeof isTicketInactive === "function" ? isTicketInactive(t.progress) : false));
    if (activeReqs.length > 0) {
      briefingNote = `saat ini ada <strong class="text-indigo-400">${activeReqs.length} request desainmu</strong> yang sedang diproses tim. Ada yang mau diajukan lagi? 🎨`;
    }
  }

  textEl.innerHTML = `${greeting} <strong class="text-indigo-400">${displayName}</strong>, ${briefingNote}`;

  let buttons = [];
  if (currentUser.role === "ADMIN" || currentUser.role === "DESIGNER") {
    const targetPic = (currentUser.picBoard || "").trim();
    if (targetPic) {
      buttons.push({
        label: `🎯 Tiket ${targetPic}`,
        action: () => {
          if (typeof selectPicFilter === "function") selectPicFilter(targetPic);
          else {
            const opt = Array.from(document.querySelectorAll("#pic-menu button, #pic-dropdown-menu button")).find(b => b.innerText.toUpperCase().includes(targetPic.toUpperCase()));
            if (opt) opt.click();
          }
          toggleRobotBubble(false);
        }
      });
    }
    buttons.push(
      { label: "🔥 Cek Urgent", action: () => { document.getElementById("radar-btn")?.click(); toggleRobotBubble(false); } },
      { label: "📊 Reportku", action: () => { showRobotPersonalReport(); } },
      { label: "Template Brief", action: () => { openRobotBriefHelper(); } },
      { label: "🧭 Panduan", action: () => { window.__allowManualV2Tour=true; window.openV2BotTour(true); } }
    );
  } else {
    buttons = [
      { label: "➕ Request Desain", action: () => { const btn = Array.from(document.querySelectorAll("nav button, header button")).find(b => /request|form/i.test(b.innerText)); if (btn) btn.click(); toggleRobotBubble(false); } },
      { label: "💬 Tanya Tim", action: () => { if (typeof toggleChatDrawer === "function") toggleChatDrawer(); toggleRobotBubble(false); } },
      { label: "Template Brief", action: () => { openRobotBriefHelper(); } },
      { label: "🧭 Panduan", action: () => { window.openV2BotTour(); } }
    ];
  }

  actionsEl.innerHTML = "";
  buttons.forEach(b => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bg-zinc-800 hover:bg-indigo-600 text-zinc-200 hover:text-white px-2.5 py-1 rounded-lg text-[10px] font-semibold transition border border-zinc-700/80";
    btn.innerText = b.label;
    btn.onclick = b.action;
    actionsEl.appendChild(btn);
  });

  widget.classList.remove("hidden");
  if (bubbleEl) bubbleEl.classList.remove("hidden");
  if (typeof window.restoreRobotPosition === "function") window.restoreRobotPosition();
  const tourKey = "designhub_tour_done_" + currentUser.username;
  if (!localStorage.getItem(tourKey) && !window.__tourAutoStarted) {
    window.__tourAutoStarted = true;
    setTimeout(() => window.openV2BotTour(), 1400);
  }
}

function toggleRobotBubble(forceState) {
  if (window.__robotJustDragged) return;
  const bubble = document.getElementById("ai-guide-bubble");
  if (!bubble) return;
  if (typeof forceState === "boolean") {
    bubble.classList.toggle("hidden", !forceState);
  } else {
    bubble.classList.toggle("hidden");
  }
  if (!bubble.classList.contains("hidden") && typeof window.positionRobotBubble === "function") {
    window.positionRobotBubble();
  }
}

setTimeout(initRobotGuide, 800);




function getAllBoardPicNames() {
  const set = new Set();
  if (Array.isArray(allTickets)) {
    allTickets.forEach(t => {
      const p = String(t.pic || "").trim();
      if (p && p !== "-" && !/belum/i.test(p)) set.add(p);
    });
  }
  return Array.from(set).sort();
}

async function assignUserPicBoard(username, picBoardVal) {
  showToast("Menyimpan tautan PIC Board...");
  try {
    await fetch(SCRIPT_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "update_pic_board",
        username: username,
        picBoard: picBoardVal
      })
    });
    if (currentUser && currentUser.username === username) {
      currentUser.picBoard = picBoardVal;
      if (localStorage.getItem("designhub_user")) localStorage.setItem("designhub_user", JSON.stringify(currentUser));
      if (sessionStorage.getItem("designhub_user")) sessionStorage.setItem("designhub_user", JSON.stringify(currentUser));
      if (typeof initRobotGuide === "function") initRobotGuide();
    }
    showToast("PIC Board untuk " + username + " berhasil ditautkan ke: " + (picBoardVal || "Tidak ada"));
  } catch (e) {
    showToast("Gagal menyimpan PIC Board.", "error");
  }
}


function showRobotPersonalReport() {
  const box = document.getElementById("robot-personal-report");
  if (!box || !currentUser) return;

  const targetPic = (currentUser.picBoard || currentUser.nama || "").trim().toUpperCase();
  if (!targetPic || !Array.isArray(allTickets)) {
    box.innerHTML = '<div class="text-zinc-400">Akun belum ditautkan ke PIC Board.</div>';
    box.classList.remove("hidden");
    return;
  }

  const now = new Date();
  const curMonth = now.getMonth();
  const curYear = now.getFullYear();
  const todayStr = now.toLocaleDateString("id-ID");

  let doneToday = 0;
  let doneMonth = 0;
  let activeNow = 0;

  allTickets.forEach(t => {
    if (String(t.pic || "").trim().toUpperCase() !== targetPic) return;
    const prog = String(t.progress || "").toLowerCase();
    const isDone = prog.includes("selesai") || prog.includes("done");
    const isCanceled = prog.includes("cancel") || prog.includes("batal");

    if (!isDone && !isCanceled) {
      activeNow++;
      return;
    }

    if (isDone) {
      // Cek tanggal selesai / timestamp tiket
      const rawDate = t.tglSelesai || t.updatedAt || t.timestamp || t.deadline || "";
      const d = rawDate ? new Date(rawDate) : null;
      if (d && !isNaN(d.getTime())) {
        if (d.getMonth() === curMonth && d.getFullYear() === curYear) doneMonth++;
        if (d.toLocaleDateString("id-ID") === todayStr) doneToday++;
      } else {
        // Fallback jika format tanggal string DD/MM/YYYY
        const strD = String(rawDate);
        const mPad = String(curMonth + 1).padStart(2, "0");
        if (strD.includes(`/${mPad}/${curYear}`) || strD.includes(`-${mPad}-`)) doneMonth++;
        if (strD.startsWith(todayStr.split(" ")[0])) doneToday++;
      }
    }
  });

  box.innerHTML = `
    <div class="flex items-center justify-between border-b border-zinc-800 pb-1 mb-1">
      <span class="font-bold text-indigo-400">📊 Capaian ${targetPic}</span>
      <button type="button" onclick="document.getElementById('robot-personal-report').classList.add('hidden')" class="text-zinc-500 hover:text-zinc-300 text-[10px]">Tutup</button>
    </div>
    <div class="flex justify-between text-zinc-300">
      <span>Selesai Hari Ini:</span>
      <strong class="text-emerald-400">${doneToday} tiket</strong>
    </div>
    <div class="flex justify-between text-zinc-300">
      <span>Selesai Bulan Ini:</span>
      <strong class="text-indigo-300">${doneMonth} tiket</strong>
    </div>
    <div class="flex justify-between text-zinc-400 pt-0.5 border-t border-zinc-800/70">
      <span>Antrean Aktif:</span>
      <strong class="text-amber-400">${activeNow} tiket</strong>
    </div>
  `;
  box.classList.remove("hidden");
}


let currentTourSteps = [];
let currentTourIndex = 0;

function getTourStepsByRole(role) {
  if (role === "ADMIN" || role === "DESIGNER") {
    return [
      {
        selector: "#radar-btn",
        title: "🔥 Deadline Radar & Filter Cepat",
        desc: "Gunakan tombol ini untuk melihat tiket paling mendesak, atau klik tombol panah ▾ di kanan PIC untuk menyaring Divisi, Jenis Konten, dan Prioritas."
      },
      {
        selector: "#tickets-grid, #ticket-list, main",
        title: "🖼️ Kartu Tiket & Intip Asset Foto",
        desc: "Arahkan kursor (hover) ke tombol Asset Foto ↗ untuk mengintip foto di dalam folder Drive, atau klik kartu tiket lalu tekan Cmd+A untuk menyalin brief secara instan."
      },
      {
        selector: "CHAT_BUTTON_DYNAMIC",
        title: "💬 Live Chat & Tim Online",
        desc: "Klik tab CHAT di sisi kiri untuk koordinasi cepat, kirim stiker, atau screenshot revisi. Avatar di bawahnya menampilkan tim yang sedang online."
      },
      {
        selector: "#ai-guide-widget",
        title: "🤖 Asisten Kerja Pribadimu",
        desc: "Klik robot di pojok kanan bawah kapan saja untuk mengecek ringkasan tiket aktifmu (Reportku) atau mengulangi panduan ini."
      }
    ];
  }
  return [
    {
      selector: "nav, header",
      title: "➕ Ajukan & Pantau Request Desain",
      desc: "Gunakan menu di bagian atas untuk membuat pengajuan desain baru atau memantau progres tiket yang sedang dikerjakan tim desain."
    },
    {
      selector: "#tickets-grid, #ticket-list, main",
      title: "🔗 Penting: Link Google Drive Publik",
      desc: "Pastikan folder Asset Foto dan Referensi disetel ke \"Anyone with the link\" agar desainer bisa langsung melihat pratinjau fotonya tanpa kendala izin."
    },
    {
      selector: "CHAT_BUTTON_DYNAMIC",
      title: "💬 Komunikasi Cepat dengan Desainer",
      desc: "Gunakan panel CHAT di sisi kiri jika ada catatan tambahan mendadak atau koordinasi revisi dengan tim desain."
    }
  ];
}

function startOnboardingTour() {
  
  if (!currentUser) return;
  toggleRobotBubble(false);
  currentTourSteps = getTourStepsByRole(currentUser.role);
  currentTourIndex = 0;
  renderTourStep();
}

function renderTourStep() {
  document.querySelectorAll(".tour-spotlight-target").forEach(el => el.classList.remove("tour-spotlight-target"));
  const card = document.getElementById("onboarding-tour-card");
  if (!card || currentTourSteps.length === 0) return;

  const step = currentTourSteps[currentTourIndex];
  document.getElementById("tour-step-badge").innerText = `Langkah ${currentTourIndex + 1} / ${currentTourSteps.length}`;
  document.getElementById("tour-step-title").innerText = step.title;
  document.getElementById("tour-step-desc").innerText = step.desc;

  const prevBtn = document.getElementById("tour-prev-btn");
  const nextBtn = document.getElementById("tour-next-btn");
  if (prevBtn) prevBtn.style.visibility = currentTourIndex === 0 ? "hidden" : "visible";
  if (nextBtn) nextBtn.innerText = currentTourIndex === currentTourSteps.length - 1 ? "Selesai ✓" : "Lanjut →";

  let targetEl = null;
  if (step.selector === "CHAT_BUTTON_DYNAMIC") {
    targetEl = Array.from(document.querySelectorAll("button, div")).find(el => {
      const txt = (el.innerText || "").replace(/\s+/g, "").toUpperCase();
      const r = el.getBoundingClientRect();
      return txt === "CHAT" && r.width > 0 && r.left < 60;
    });
    if (!targetEl) targetEl = document.getElementById("online-users-dock");
    if (targetEl) targetEl.style.position = "fixed";
  } else {
    if (window.__tourOpenedChat && typeof toggleChatDrawer === "function" && !document.getElementById("chat-drawer")?.classList.contains("hidden")) {
      toggleChatDrawer();
      window.__tourOpenedChat = false;
    }
    targetEl = document.querySelector(step.selector);
  }
  if (targetEl) {
    targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
    targetEl.classList.add("tour-spotlight-target");
  }
  card.classList.remove("hidden");
}

function nextTourStep() {
  if (currentTourIndex < currentTourSteps.length - 1) {
    currentTourIndex++;
    renderTourStep();
  } else {
    endOnboardingTour(true);
  }
}

function prevTourStep() {
  if (currentTourIndex > 0) {
    currentTourIndex--;
    renderTourStep();
  }
}

function endOnboardingTour(markSeen) {
  if (window.__tourOpenedChat && typeof toggleChatDrawer === "function" && !document.getElementById("chat-drawer")?.classList.contains("hidden")) {
    toggleChatDrawer();
    window.__tourOpenedChat = false;
  }
  document.querySelectorAll(".tour-spotlight-target").forEach(el => el.classList.remove("tour-spotlight-target"));
  document.getElementById("onboarding-tour-card")?.classList.add("hidden");
  if (markSeen && currentUser) {
    localStorage.setItem("designhub_tour_done_" + currentUser.username, "1");
    showToast("Panduan selesai! Klik ikon robot kapan saja jika ingin mengulanginya.");
  }
}


let lastSmartNudgeSignature = "";

function runRobotSmartNudge() {
  const widget = document.getElementById("ai-guide-widget");
  const nudgeBox = document.getElementById("robot-smart-nudge");
  const bubbleEl = document.getElementById("ai-guide-bubble");
  if (!widget || !nudgeBox || !currentUser || !Array.isArray(allTickets)) return;

  const myPic = (currentUser.picBoard || currentUser.nama || "").trim().toUpperCase();
  const displayName = (currentUser.nama || "").trim().toLowerCase();

  let myTickets = [];
  if (currentUser.role === "DESIGNER" || currentUser.role === "ADMIN") {
    if (!myPic) return;
    myTickets = allTickets.filter(t => {
      const inactive = typeof isTicketInactive === "function" ? isTicketInactive(t.progress) : false;
      return !inactive && String(t.pic || "").trim().toUpperCase() === myPic;
    });
  } else {
    myTickets = allTickets.filter(t => {
      const inactive = typeof isTicketInactive === "function" ? isTicketInactive(t.progress) : false;
      return !inactive && String(t.email || t.pemohon || "").toLowerCase().includes(displayName);
    });
  }

  const revTickets = myTickets.filter(t => /revisi/i.test(String(t.progress || "")));
  const urgentDlTickets = myTickets.filter(t => {
    const sh = String(t.sisa_hari || "").toLowerCase();
    return /hari ini|today|0 hari|telat|overdue|-/.test(sh);
  });

  const robotBtn = widget.querySelector("button[onclick*='toggleRobotBubble']");
  const robotDot = robotBtn ? robotBtn.querySelector("span") : null;
  const robotEyes = widget.querySelectorAll(".robot-eye-anim");
  const headRect = widget.querySelector("svg rect[x='14']");
  const bodyPath = widget.querySelector("svg path[d^='M22']");
  const mouthPath = widget.querySelector("svg path[d^='M28']");
  const antennaDot = widget.querySelector("svg circle[cx='32']");

  if (revTickets.length === 0 && urgentDlTickets.length === 0) {
    nudgeBox.classList.add("hidden");
    if (robotBtn) {
      robotBtn.classList.remove("robot-angry-anim", "robot-fire-ring", "from-red-600", "to-orange-500");
      document.getElementById("robot-fire-layer")?.classList.add("hidden");
      document.getElementById("robot-angry-brows")?.classList.add("hidden");
      robotBtn.classList.add("robot-float-anim", "from-indigo-600", "to-violet-500");
    }
    if (robotDot) robotDot.className = "absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 ring-2 ring-zinc-950";
    robotEyes.forEach(eye => eye.setAttribute("fill", "#FDE68A"));
    if (headRect) { headRect.setAttribute("fill", "#18181b"); headRect.setAttribute("stroke", "#FBBF24"); }
    if (bodyPath) bodyPath.setAttribute("fill", "#D97706");
    if (mouthPath) { mouthPath.setAttribute("d", "M28 32 Q32 35 36 32"); mouthPath.setAttribute("stroke", "#34d399"); }
    if (antennaDot) antennaDot.setAttribute("fill", "#34d399");
    return;
  }

  // MODE KEBAKARAN EMOSI (MERAH MENYALA + GETAR PANIK)
  if (robotBtn) {
    robotBtn.classList.remove("robot-float-anim", "from-indigo-600", "to-violet-500", "from-rose-600", "to-amber-500");
    robotBtn.classList.add("robot-angry-anim", "robot-fire-ring", "from-red-600", "to-orange-500");
    document.getElementById("robot-fire-layer")?.classList.remove("hidden");
    document.getElementById("robot-angry-brows")?.classList.remove("hidden");
  }
  if (robotDot) robotDot.className = "absolute top-0 right-0 w-3.5 h-3.5 rounded-full bg-red-500 ring-2 ring-zinc-950 animate-ping";
  robotEyes.forEach(eye => eye.setAttribute("fill", "#ef4444"));
  if (headRect) { headRect.setAttribute("fill", "#450a0a"); headRect.setAttribute("stroke", "#ef4444"); }
  if (bodyPath) bodyPath.setAttribute("fill", "#dc2626");
  if (mouthPath) { mouthPath.setAttribute("d", "M27 33 Q32 29 37 33"); mouthPath.setAttribute("stroke", "#fbbf24"); }
  if (antennaDot) antennaDot.setAttribute("fill", "#ef4444");

  let shoutParts = [];
  if (urgentDlTickets.length > 0) {
    const sample = urgentDlTickets[0];
    const code = sample.ticket_id || sample.noTiket || "-";
    const title = sample.kebutuhan || sample.judul || "Desain";
    const extra = urgentDlTickets.length > 1 ? ` (+ ${urgentDlTickets.length - 1} tiket lainnya)` : "";
    shoutParts.push(`<div>🔥 <strong>WOY ADA DEADLINE!</strong> Ini tiket <span class="text-amber-300 font-bold">${code} (${title})</span>${extra} udah mepet, cepet kelarin!!</div>`);
  }
  if (revTickets.length > 0) {
    const sampleRev = revTickets[0];
    const codeRev = sampleRev.ticket_id || sampleRev.noTiket || "-";
    const titleRev = sampleRev.kebutuhan || sampleRev.judul || "Desain";
    const extraRev = revTickets.length > 1 ? ` (+ ${revTickets.length - 1} lainnya)` : "";
    shoutParts.push(`<div>💢 <strong>ADA REVISI WOY!</strong> Tiket <span class="text-rose-300 font-bold">${codeRev} (${titleRev})</span>${extraRev} minta dibenerin sekarang!</div>`);
  }

  nudgeBox.className = "bg-red-950/90 border border-red-500 rounded-xl p-2.5 text-[11px] space-y-1.5 shadow-lg shadow-red-950/50";
  nudgeBox.innerHTML = `
    <div class="font-black text-red-400 tracking-wide uppercase flex items-center gap-1">
      <span>🚨 MODE DARURAT DEADLINE</span>
    </div>
    <div class="text-zinc-100 leading-relaxed space-y-1">${shoutParts.join("")}</div>
  `;
  nudgeBox.classList.remove("hidden");

  const sig = revTickets.length + "|" + urgentDlTickets.length;
  if (sig !== lastSmartNudgeSignature) {
    lastSmartNudgeSignature = sig;
    if (bubbleEl) {
      bubbleEl.classList.remove("hidden");
      if (typeof window.positionRobotBubble === "function") window.positionRobotBubble();
    }
  }
}

setInterval(runRobotSmartNudge, 10000);
setTimeout(runRobotSmartNudge, 2500);


function openRobotBriefHelper() {
  const reqTab = Array.from(document.querySelectorAll("nav button, header button")).find(b => /request|form/i.test(b.innerText));
  if (reqTab) reqTab.click();
  document.getElementById("robot-brief-helper")?.classList.remove("hidden");
}

function applyRobotBriefTemplate(type) {
  const templates = {
    feeds: "UKURAN: 1080 x 1350 px (4:5) / Slide ...\nHEADLINE UTAMA: ...\nSUB-HEADLINE: ...\nISI COPYWRITING:\n- Poin 1: ...\n- Poin 2: ...\nCALL TO ACTION (CTA): ...\nNUANSA WARNA / REFERENSI: ...",
    story: "UKURAN: 1080 x 1920 px (9:16)\nHEADLINE SINGKAT: ...\nTEKS PENDUKUNG: ...\nCTA / LINK STICKER: ...\nCATATAN KHUSUS: ...",
    banner: "UKURAN CETAK: ... x ... cm (Resolusi Tinggi)\nNAMA EVENT / PROGRAM: ...\nTANGGAL & LOKASI: ...\nLOGO YANG WAJIB MASUK: ...\nINFORMASI TAMBAHAN: ...",
    promo: "NAMA MENU / PAKET PROMO: ...\nHARGA PROMO & HARGA CORET: ...\nPERIODE BERLAKU: ...\nSYARAT & KETENTUAN SINGKAT: ...\nOUTLET BERLAKU: ..."
  };

  const reqTab = Array.from(document.querySelectorAll("nav button, header button")).find(b => /request|form/i.test(b.innerText));
  if (reqTab) reqTab.click();

  setTimeout(() => {
    const formContainer = document.getElementById("view-form") || document.querySelector("form");
    const textarea = formContainer ? formContainer.querySelector("textarea") : document.querySelector("textarea");
    if (!textarea) {
      showToast("Buka tab + Request Desain terlebih dahulu.", "error");
      return;
    }
    if (textarea.value.trim() && !confirm("Timpa teks brief yang sudah ada dengan template ini?")) return;
    textarea.value = templates[type] || "";
    textarea.focus();
    document.getElementById("robot-brief-helper")?.classList.add("hidden");
    toggleRobotBubble(false);
    showToast("Template brief berhasil diisikan! Silakan lengkapi bagian titik-titik.");
  }, 150);
}






(function initGlobalRobotDrag() {
  if (window.__globalRobotDragInstalled) return;
  window.__globalRobotDragInstalled = true;

  let dragging = false;
  let moved = false;
  let sx = 0, sy = 0, ox = 0, oy = 0;

  window.positionRobotBubble = function() {
    const widget = document.getElementById("ai-guide-widget");
    const bubble = document.getElementById("ai-guide-bubble");
    if (!widget || !bubble || bubble.classList.contains("hidden")) return;

    const r = widget.getBoundingClientRect();
    const bW = 275;
    const bH = bubble.offsetHeight || 220;
    const pad = 14;

    // Posisi horizontal bubble: jika robot di sisi kiri -> bubble di kanan robot; jika di kanan -> bubble di kiri robot
    let bLeft = (r.left < window.innerWidth / 2) ? (r.right + 12) : (r.left - bW - 12);
    bLeft = Math.min(Math.max(pad, bLeft), Math.max(pad, window.innerWidth - bW - pad));

    // Posisi vertikal bubble: sejajarkan bagian bawah bubble dengan robot, atau dorong turun jika mentok atas
    let bTop = r.bottom - bH;
    if (bTop < pad) bTop = Math.min(r.top, Math.max(pad, window.innerHeight - bH - pad));
    if (bTop + bH > window.innerHeight - pad) bTop = Math.max(pad, window.innerHeight - bH - pad);

    bubble.style.left = Math.round(bLeft) + "px";
    bubble.style.top = Math.round(bTop) + "px";
  };

  function snapToEdge(widget, rawX, rawY, animate) {
    const margin = 18;
    const size = 56;
    const maxY = Math.max(margin, window.innerHeight - size - margin);
    const clampedY = Math.min(Math.max(margin, rawY), maxY);

    const centerX = rawX + (size / 2);
    const snappedX = (centerX < window.innerWidth / 2)
      ? margin
      : Math.max(margin, window.innerWidth - size - margin);

    if (animate) {
      widget.style.transition = "left 0.25s cubic-bezier(0.22, 1, 0.36, 1), top 0.25s cubic-bezier(0.22, 1, 0.36, 1)";
      setTimeout(() => {
        widget.style.transition = "";
        window.positionRobotBubble();
      }, 270);
    }

    widget.style.right = "auto";
    widget.style.bottom = "auto";
    widget.style.left = Math.round(snappedX) + "px";
    widget.style.top = Math.round(clampedY) + "px";
    window.positionRobotBubble();

    return { left: Math.round(snappedX), top: Math.round(clampedY) };
  }

  window.restoreRobotPosition = function() {
    const widget = document.getElementById("ai-guide-widget");
    if (!widget) return;
    try {
      const saved = JSON.parse(localStorage.getItem("designhub_robot_pos") || "null");
      if (saved && typeof saved.left === "number" && typeof saved.top === "number") {
        snapToEdge(widget, saved.left, saved.top, false);
      } else {
        snapToEdge(widget, window.innerWidth - 74, window.innerHeight - 74, false);
      }
    } catch (e) {}
  };

  document.addEventListener("mousedown", (e) => {
    const btn = e.target.closest("#ai-guide-widget button[onclick*='toggleRobotBubble']");
    if (!btn || e.button !== 0) return;
    const widget = document.getElementById("ai-guide-widget");
    if (!widget) return;
    e.preventDefault();
    const r = widget.getBoundingClientRect();
    dragging = true;
    moved = false;
    sx = e.clientX;
    sy = e.clientY;
    ox = r.left;
    oy = r.top;
    widget.style.transition = "";
    btn.style.cursor = "grabbing";
  });

  document.addEventListener("mousemove", (e) => {
    if (!dragging) return;
    const widget = document.getElementById("ai-guide-widget");
    if (!widget) return;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (!moved && Math.hypot(dx, dy) < 4) return;
    moved = true;

    const maxX = Math.max(8, window.innerWidth - 64);
    const maxY = Math.max(8, window.innerHeight - 64);
    const nx = Math.min(Math.max(8, ox + dx), maxX);
    const ny = Math.min(Math.max(8, oy + dy), maxY);

    widget.style.right = "auto";
    widget.style.bottom = "auto";
    widget.style.left = nx + "px";
    widget.style.top = ny + "px";
    window.positionRobotBubble();
  });

  document.addEventListener("mouseup", () => {
    if (!dragging) return;
    dragging = false;
    const widget = document.getElementById("ai-guide-widget");
    const btn = widget?.querySelector("button[onclick*='toggleRobotBubble']");
    if (btn) btn.style.cursor = "grab";
    if (moved && widget) {
      const r = widget.getBoundingClientRect();
      const finalPos = snapToEdge(widget, r.left, r.top, true);
      localStorage.setItem("designhub_robot_pos", JSON.stringify(finalPos));
      window.__robotJustDragged = true;
      setTimeout(() => { window.__robotJustDragged = false; }, 150);
    }
  });

  window.addEventListener("resize", () => window.restoreRobotPosition());
})();


function toggleV2Sidebar() {
  const e = document.body.classList.toggle("v2-exp");
  localStorage.setItem("designhub_v2_exp", e ? "1" : "0");
}
function setV2Tab(tab) {
  window.__v2CurrentPageTab = tab;
  const lbl = { board: "Board Desainer", request: "Request Desain", report: "Monthly Report" };
  const bc = document.getElementById("v2-bc-lbl");
  if (bc) bc.innerText = lbl[tab] || "Board Desainer";
  // Jika laci chat sedang terbuka saat pindah tab, tutup laci chat sekalian
  const drawer = document.getElementById("chat-drawer");
  if (drawer && !drawer.classList.contains("-translate-x-full")) {
    drawer.classList.add("-translate-x-full");
    drawer.style.transform = "";
  }
  syncV2SidebarHighlight();
}
function openV2NotifMenu() {
  const menu = document.getElementById("notif-dropdown-menu");
  if (!menu) return;
  if (menu.parentElement !== document.body) document.body.appendChild(menu);

  // Tutup profil & tutup Live Chat agar tidak bertumpuk
  document.getElementById("profile-dropdown")?.classList.add("hidden");
  const drawer = document.getElementById("chat-drawer");
  if (drawer) { drawer.classList.add("-translate-x-full"); drawer.style.transform = ""; }

  const willOpen = menu.classList.contains("hidden");
  menu.classList.toggle("hidden");
  if (willOpen) {
    if (typeof renderNotifications === "function") renderNotifications();
    if (typeof setV2ActiveBtn === "function") setV2ActiveBtn("notif");
  } else {
    if (typeof setV2ActiveBtn === "function") setV2ActiveBtn(window.__v2CurrentPageTab || "board");
  }
}

function openV2ChatDrawer() {
  const drawer = document.getElementById("chat-drawer");
  if (!drawer) return;

  // Tutup profil & tutup Notifikasi agar tidak bertumpuk
  document.getElementById("profile-dropdown")?.classList.add("hidden");
  document.getElementById("notif-dropdown-menu")?.classList.add("hidden");

  const isClosed = drawer.classList.contains("-translate-x-full");
  if (isClosed) {
    drawer.classList.remove("-translate-x-full");
    drawer.style.transform = "translateX(0px)";
    if (typeof loadChatMessages === "function") loadChatMessages();
    if (typeof setV2ActiveBtn === "function") setV2ActiveBtn("chat");
  } else {
    drawer.classList.add("-translate-x-full");
    drawer.style.transform = "";
    if (typeof setV2ActiveBtn === "function") setV2ActiveBtn(window.__v2CurrentPageTab || "board");
  }
}

// Pastikan saat tombol X di dalam #chat-drawer diklik, highlight sidebar kembali ke tab halaman aktif
document.addEventListener("click", (e) => {
  if (e.target.closest("#chat-drawer button[onclick*='toggleChat']")) {
    setTimeout(syncV2SidebarHighlight, 50);
  }
});


(function bindV2ChatSidebarHighlight() {
  const activeCls = "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30 cursor-pointer";
  const idleCls = "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.05] cursor-pointer";

  function updateHighlight() {
    const drawer = document.getElementById("chat-drawer");
    if (!drawer) return;
    const isOpen = !drawer.classList.contains("-translate-x-full") && !drawer.classList.contains("hidden");
    const activeTab = isOpen ? "chat" : (window.__v2CurrentPageTab || "board");

    ["board", "request", "report", "chat"].forEach(k => {
      const el = document.getElementById("v2-t-" + k);
      if (el) el.className = (k === activeTab) ? activeCls : idleCls;
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const drawer = document.getElementById("chat-drawer");
    if (drawer) {
      new MutationObserver(updateHighlight).observe(drawer, { attributes: true, attributeFilter: ["class", "style"] });
      updateHighlight();
    }
  });
})();

init();




function setV2ActiveBtn(key) {
  const activeCls = "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30 cursor-pointer";
  const idleCls = "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.05] cursor-pointer";
  ["board", "request", "report", "insights", "chat", "notif"].forEach(k => {
    const el = document.getElementById("v2-t-" + k);
    if (el) el.className = (k === key) ? activeCls : idleCls;
  });
}

// Saat klik di luar menu notif/chat atau tutup, kembalikan nyala oranye ke tab halaman aktif
document.addEventListener("click", (e) => {
  if (!e.target.closest("#v2-sidebar") && !e.target.closest("#notif-dropdown-menu") && !e.target.closest("#chat-drawer")) {
    setV2ActiveBtn(window.__v2CurrentPageTab || "board");
  }
});

// Sinkronisasi sekali jalan untuk profil & jam sholat
setInterval(() => {
  const u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
  if (u) {
    const n = document.getElementById("v2-u-name");
    const r = document.getElementById("v2-u-role");
    const img = document.getElementById("v2-av-img");
    const init = document.getElementById("v2-av-init");
    if (n) n.innerText = u.nama || u.username || "User";
    if (r) r.innerText = u.role || "MEMBER";
    if (u.avatar && String(u.avatar).startsWith("data:image") && img && init) {
      img.src = u.avatar;
      img.classList.remove("hidden");
      init.classList.add("hidden");
    }
  }
  const adzanSrc = document.getElementById("next-prayer-name");
  const timeSrc = document.getElementById("next-prayer-time");
  const adzanDst = document.getElementById("v2-adzan-lbl");
  if (adzanSrc && timeSrc && adzanDst) {
    adzanDst.innerText = adzanSrc.innerText + " " + timeSrc.innerText;
  }
}, 1000);


window.openV2NotifMenu = function() {
  document.getElementById("insights-drawer")?.classList.add("translate-x-full");
  const menu = document.getElementById("notif-dropdown-menu");
  if (!menu) return;
  if (menu.parentElement !== document.body) document.body.appendChild(menu);

  // Tutup profil & paksa tutup Live Chat
  document.getElementById("profile-dropdown")?.classList.add("hidden");
  const drawer = document.getElementById("chat-drawer");
  if (drawer) {
    drawer.classList.add("-translate-x-full");
    drawer.style.transform = "";
  }

  const willOpen = menu.classList.contains("hidden");
  menu.classList.toggle("hidden");
  if (willOpen) {
    if (typeof renderNotifications === "function") renderNotifications();
    if (typeof setV2ActiveBtn === "function") setV2ActiveBtn("notif");
  } else {
    if (typeof setV2ActiveBtn === "function") setV2ActiveBtn(window.__v2CurrentPageTab || "board");
  }
};

window.openV2ChatDrawer = function() {
  document.getElementById("insights-drawer")?.classList.add("translate-x-full");
  const drawer = document.getElementById("chat-drawer");
  if (!drawer) return;

  // Tutup profil & paksa tutup Notifikasi
  document.getElementById("profile-dropdown")?.classList.add("hidden");
  document.getElementById("notif-dropdown-menu")?.classList.add("hidden");

  const isClosed = drawer.classList.contains("-translate-x-full");
  if (isClosed) {
    drawer.classList.remove("-translate-x-full");
    drawer.style.transform = "translateX(0px)";
    if (typeof loadChatMessages === "function") loadChatMessages();
    if (typeof setV2ActiveBtn === "function") setV2ActiveBtn("chat");
  } else {
    drawer.classList.add("-translate-x-full");
    drawer.style.transform = "";
    if (typeof setV2ActiveBtn === "function") setV2ActiveBtn(window.__v2CurrentPageTab || "board");
  }
};


window.setV2ActiveBtn = function(key) {
  const activeCls = "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30 cursor-pointer";
  const idleCls = "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.05] cursor-pointer";
  ["board", "request", "report", "insights", "chat", "notif"].forEach(k => {
    const el = document.getElementById("v2-t-" + k);
    if (el) el.className = (k === key) ? activeCls : idleCls;
  });
};

window.openV2NotifMenu = function() {
  const menu = document.getElementById("notif-dropdown-menu");
  if (!menu) return;
  if (menu.parentElement !== document.body) document.body.appendChild(menu);

  document.getElementById("profile-dropdown")?.classList.add("hidden");
  const drawer = document.getElementById("chat-drawer");
  if (drawer) { drawer.classList.add("-translate-x-full"); drawer.style.transform = ""; }

  const willOpen = menu.classList.contains("hidden");
  menu.classList.toggle("hidden");
  if (willOpen) {
    if (typeof renderNotifications === "function") renderNotifications();
    window.setV2ActiveBtn("notif");
  } else {
    window.setV2ActiveBtn(window.__v2CurrentPageTab || "board");
  }
};


window.syncV2ActiveFromView = function() {
  const drawer = document.getElementById("chat-drawer");
  const notifMenu = document.getElementById("notif-dropdown-menu");
  const insDrawer = document.getElementById("insights-drawer");

  const isChatOpen = drawer && !drawer.classList.contains("-translate-x-full") && !drawer.classList.contains("hidden") && drawer.style.display !== "none";
  const isNotifOpen = notifMenu && !notifMenu.classList.contains("hidden");
  const isInsOpen = insDrawer && !insDrawer.classList.contains("translate-x-full") && !insDrawer.classList.contains("hidden");

  if (isChatOpen) { window.setV2ActiveBtn("chat"); return; }
  if (isNotifOpen) { window.setV2ActiveBtn("notif"); return; }
  if (isInsOpen) { window.setV2ActiveBtn("insights"); return; }

  const vRep = document.getElementById("view-report");
  const vForm = document.getElementById("view-form");
  let tab = "board";
  if (vRep && !vRep.classList.contains("hidden") && vRep.offsetParent !== null) tab = "report";
  else if (vForm && !vForm.classList.contains("hidden") && vForm.offsetParent !== null) tab = "request";

  window.__v2CurrentPageTab = tab;
  window.setV2ActiveBtn(tab);

  const lbl = { board: "Board Desainer", request: "Request Desain", report: "Monthly Report" };
  const bc = document.getElementById("v2-bc-lbl");
  if (bc) bc.innerText = lbl[tab];
};

// Pastikan gelembung robot tidak pernah terpotong keluar batas kanan layar
window.clampRobotBubble = function() {
  const b = document.getElementById("ai-guide-bubble");
  if (!b || b.classList.contains("hidden")) return;
  const r = b.getBoundingClientRect();
  if (r.right > window.innerWidth - 12) {
    b.style.left = Math.max(80, window.innerWidth - b.offsetWidth - 16) + "px";
  }
};

setInterval(() => {
  if (typeof window.syncV2ActiveFromView === "function") window.syncV2ActiveFromView();
  if (typeof window.clampRobotBubble === "function") window.clampRobotBubble();
}, 300);


window.goV2Page = function(tab) {
  document.getElementById("insights-drawer")?.classList.add("translate-x-full");
  // Tutup drawer chat & dropdown notif/profil jika sedang terbuka
  document.getElementById("notif-dropdown-menu")?.classList.add("hidden");
  document.getElementById("profile-dropdown")?.classList.add("hidden");
  const drawer = document.getElementById("chat-drawer");
  if (drawer) { drawer.classList.add("-translate-x-full"); drawer.style.transform = ""; }

  const vDash = document.getElementById("view-dashboard");
  const vForm = document.getElementById("view-form");
  const vRep = document.getElementById("view-report");

  if (tab === "board") {
    document.getElementById("tab-dashboard")?.click();
    if (typeof switchView === "function") switchView("dashboard");
    vDash?.classList.remove("hidden");
    vForm?.classList.add("hidden");
    vRep?.classList.add("hidden");
  } else if (tab === "request") {
    document.getElementById("tab-form")?.click();
    if (typeof switchView === "function") switchView("form");
    vDash?.classList.add("hidden");
    vForm?.classList.remove("hidden");
    vRep?.classList.add("hidden");
  } else if (tab === "report") {
    document.getElementById("tab-report")?.click();
    if (typeof switchView === "function") switchView("report");
    vDash?.classList.add("hidden");
    vForm?.classList.add("hidden");
    vRep?.classList.remove("hidden");
  }

  window.__v2CurrentPageTab = tab;
  if (typeof window.syncV2ActiveFromView === "function") window.syncV2ActiveFromView();
};


document.addEventListener("click", (e) => {
  const closeBtn = e.target.closest("#chat-drawer button");
  if (!closeBtn) return;
  const txt = (closeBtn.innerText || "").trim();
  const oc = closeBtn.getAttribute("onclick") || "";
  if (txt === "✕" || txt === "×" || txt === "X" || /toggleChat/i.test(oc)) {
    const drawer = document.getElementById("chat-drawer");
    if (drawer) {
      drawer.classList.add("-translate-x-full");
      drawer.style.transform = "";
    }
    if (typeof window.syncV2ActiveFromView === "function") {
      window.syncV2ActiveFromView();
    }
  }
}, true);


window.closeV2ChatDrawer = function() {
  const drawer = document.getElementById("chat-drawer");
  if (!drawer) return;
  drawer.classList.add("-translate-x-full", "v2-closed");
  drawer.style.transform = "";
  drawer.style.display = "none";
  if (typeof window.syncV2ActiveFromView === "function") window.syncV2ActiveFromView();
};

window.openV2ChatDrawer = function() {
  const drawer = document.getElementById("chat-drawer");
  if (!drawer) return;
  document.getElementById("profile-dropdown")?.classList.add("hidden");
  document.getElementById("notif-dropdown-menu")?.classList.add("hidden");

  const isClosed = drawer.classList.contains("-translate-x-full") || drawer.classList.contains("v2-closed") || drawer.style.display === "none";
  if (isClosed) {
    drawer.classList.remove("-translate-x-full", "v2-closed", "hidden");
    drawer.style.display = "flex";
    drawer.style.transform = "translateX(0px)";
    if (typeof loadChatMessages === "function") loadChatMessages();
    if (typeof window.setV2ActiveBtn === "function") window.setV2ActiveBtn("chat");
  } else {
    window.closeV2ChatDrawer();
  }
};

document.addEventListener("DOMContentLoaded", () => {
  const d = document.getElementById("chat-drawer");
  if (d) d.style.display = "none";
});

document.addEventListener("click", (e) => {
  const btn = e.target.closest("#chat-drawer button");
  if (!btn) return;
  // Tangkap tombol X di bagian atas header chat drawer
  if (btn.closest("#chat-drawer > div:first-child")) {
    e.preventDefault();
    e.stopImmediatePropagation();
    window.closeV2ChatDrawer();
  }
}, true);


window.openV2ProfileMenu = function() {
  const menu = document.getElementById("profile-dropdown");
  if (!menu) return;
  if (menu.parentElement !== document.body) {
    document.body.appendChild(menu);
  }
  document.getElementById("notif-dropdown-menu")?.classList.add("hidden");
  if (typeof window.closeV2ChatDrawer === "function") window.closeV2ChatDrawer();

  const willOpen = menu.classList.contains("hidden");
  menu.classList.toggle("hidden");
  if (willOpen) {
    menu.style.position = "fixed";
    menu.style.left = document.body.classList.contains("v2-exp") ? "232px" : "80px";
    menu.style.top = "16px";
    menu.style.right = "auto";
    menu.style.zIndex = "99";
  }
};


(function buildCategorizedSidebarDOM() {
  const sb = document.getElementById("v2-sidebar");
  if (!sb) return;

  function icon(d) {
    return '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24">' + d + '</svg>';
  }

  function item(id, title, svgD, onClickFn, extraCls) {
    const b = document.createElement("button");
    b.type = "button";
    if (id) b.id = id;
    b.title = title;
    b.className = "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.05] cursor-pointer " + (extraCls || "");
    b.innerHTML = icon(svgD) + '<span class="v2-lbl whitespace-nowrap">' + title + '</span>';
    b.onclick = onClickFn;
    return b;
  }

  function catLabel(txt) {
    const d = document.createElement("div");
    d.className = "v2-lbl px-3 pb-1 text-[9px] font-bold uppercase tracking-widest text-slate-500";
    d.innerText = txt;
    return d;
  }

  const topWrap = document.createElement("div");
  topWrap.className = "space-y-2.5";

  // Profil
  const prof = document.createElement("div");
  prof.className = "flex items-center gap-3 px-1.5 py-1 overflow-hidden";
  prof.innerHTML = '<div class="relative w-9 h-9 rounded-full bg-slate-800 border border-amber-500/40 flex items-center justify-center shrink-0 overflow-hidden"><img id="v2-av-img" src="" style="width:36px;height:36px;border-radius:9999px;object-fit:cover;" class="hidden"><span id="v2-av-init" class="text-xs font-extrabold text-amber-400">L</span></div><div class="v2-lbl min-w-0 flex-1"><div id="v2-u-name" class="text-xs font-bold text-white truncate">User</div><div id="v2-u-role" class="text-[10px] font-semibold text-amber-400 uppercase tracking-wider truncate">MEMBER</div></div>';
  topWrap.appendChild(prof);

  // Kategori 1: Workspace
  const g1 = document.createElement("div");
  g1.className = "space-y-1 pt-2.5 border-t border-white/[0.08]";
  g1.appendChild(catLabel("Workspace"));
  g1.appendChild(item("v2-t-board", "Board Desainer", '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>', () => window.goV2Page("board")));
  g1.appendChild(item("v2-t-request", "Request Desain", '<path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>', () => window.goV2Page("request")));
  g1.appendChild(item("v2-t-report", "Monthly Report", '<path stroke-linecap="round" stroke-linejoin="round" d="M3 3v18h18M7 14l4-4 4 4 5-6"/>', () => window.goV2Page("report")));
  topWrap.appendChild(g1);

  // Kategori 2: Komunikasi
  const g2 = document.createElement("div");
  g2.className = "space-y-1 pt-2.5 border-t border-white/[0.08]";
  g2.appendChild(catLabel("Komunikasi"));
  g2.appendChild(item("v2-t-chat", "Live Chat", '<path stroke-linecap="round" stroke-linejoin="round" d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/>', (e) => { e.stopPropagation(); window.openV2ChatDrawer(); }));
  g2.appendChild(item("v2-t-notif", "Notifikasi", '<path stroke-linecap="round" stroke-linejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>', (e) => { e.stopPropagation(); window.openV2NotifMenu(); }));
  g2.appendChild(item(null, "Broadcast", '<path stroke-linecap="round" stroke-linejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z"/>', () => { if (typeof openBroadcastModal === "function") openBroadcastModal(); }, "!text-amber-400/90"));
  topWrap.appendChild(g2);

  // Kategori 3: Akun & Sistem
  const g3 = document.createElement("div");
  g3.className = "space-y-1 pt-2.5 border-t border-white/[0.08]";
  g3.appendChild(catLabel("Akun & Sistem"));
  g3.appendChild(item(null, "Settings", '<circle cx="12" cy="12" r="3"/><path stroke-linecap="round" stroke-linejoin="round" d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>', () => { document.querySelector("#profile-dropdown button[onclick*='Settings'], #profile-dropdown button")?.click(); }));
  g3.appendChild(item("v2-admin-kelola-btn", "Kelola Akun", '<path stroke-linecap="round" stroke-linejoin="round" d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path stroke-linecap="round" stroke-linejoin="round" d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/>', () => { document.querySelector("#profile-dropdown button[onclick*='User'], #profile-dropdown button[onclick*='Manage']")?.click(); }, "hidden"));
  g3.appendChild(item("v2-admin-refresh-btn", "Refresh Tim", '<path stroke-linecap="round" stroke-linejoin="round" d="M23 4v6h-6M1 20v-6h6"/><path stroke-linecap="round" stroke-linejoin="round" d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>', () => { document.querySelector("#profile-dropdown button[onclick*='Refresh']")?.click(); }, "hidden"));
  g3.appendChild(item(null, "Logout", '<path stroke-linecap="round" stroke-linejoin="round" d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>', () => { if (typeof logoutUser === "function") logoutUser(); }, "!text-rose-400/90 hover:!bg-rose-500/10"));
  topWrap.appendChild(g3);

  // Kategori 4: Bawah
  const botWrap = document.createElement("div");
  botWrap.className = "space-y-1.5 pt-2.5 mt-2 border-t border-white/[0.08]";
  const adzanDiv = document.createElement("div");
  adzanDiv.className = "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-white/[0.05] border border-white/[0.08] text-[11px] text-slate-300";
  adzanDiv.innerHTML = icon('<circle cx="12" cy="12" r="9"/><path stroke-linecap="round" stroke-linejoin="round" d="M12 7v5l3 2"/>') + '<span id="v2-adzan-lbl" class="v2-lbl whitespace-nowrap font-semibold truncate">Jadwal Sholat</span>';
  botWrap.appendChild(adzanDiv);
    botWrap.appendChild(item(null, "Classic (v1)", '<path stroke-linecap="round" stroke-linejoin="round" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"/>', () => { window.startV2Rollback("index.html"); }));

  sb.innerHTML = "";
  sb.className = "fixed top-0 left-0 bottom-0 w-[68px] z-[80] bg-white/[0.035] backdrop-blur-2xl border-r border-white/[0.12] flex flex-col justify-between py-3 px-2.5 select-none overflow-y-auto no-scrollbar";
  sb.appendChild(topWrap);
  sb.appendChild(botWrap);

  setInterval(() => {
    const u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    const isAdmin = u && String(u.role || "").toUpperCase() === "ADMIN";
    document.getElementById("v2-admin-kelola-btn")?.classList.toggle("hidden", !isAdmin);
    document.getElementById("v2-admin-refresh-btn")?.classList.toggle("hidden", !isAdmin);
  }, 800);
})();


window.__v2BoardMode = window.__v2BoardMode || "desks";

window.renderV2TeamDesks = function() {
  const grid = document.getElementById("v2-team-desks-grid");
  if (!grid || !Array.isArray(allTickets)) return;

  // Kumpulkan peta foto profil berdasarkan PIC Board dari berbagai sumber (user login, tim online, atau cache user)
  const picAvatarMap = {};
  function registerUserPic(u) {
    if (!u || !u.avatar || !String(u.avatar).startsWith("data:image")) return;
    const pb = String(u.picBoard || "").trim().toUpperCase();
    const nm = String(u.nama || "").trim().toUpperCase();
    if (pb) picAvatarMap[pb] = u.avatar;
    if (nm && !picAvatarMap[nm]) picAvatarMap[nm] = u.avatar;
  }

  if (typeof currentUser !== "undefined" && currentUser) registerUserPic(currentUser);
  if (Array.isArray(window.allUsersList)) window.allUsersList.forEach(registerUserPic);
  if (Array.isArray(window.__onlineUsersCache)) window.__onlineUsersCache.forEach(registerUserPic);
  try {
    const cachedUsers = JSON.parse(localStorage.getItem("designhub_users_cache") || "[]");
    if (Array.isArray(cachedUsers)) cachedUsers.forEach(registerUserPic);
  } catch (e) {}

  const stats = {};
  let unassignedCount = 0;
  let unassignedHigh = 0;

  allTickets.forEach(t => {
    const inactive = typeof isTicketInactive === "function" ? isTicketInactive(t.progress) : false;
    if (inactive) return;

    const pic = String(t.pic || "").trim();
    const isHigh = String(t.urgency || t.prioritas || "").trim().toUpperCase() === "HIGH";
    const isRev = /revisi/i.test(String(t.progress || ""));

    if (!pic || pic.toLowerCase().includes("belum")) {
      unassignedCount++;
      if (isHigh) unassignedHigh++;
      return;
    }

    if (!stats[pic]) stats[pic] = { name: pic, active: 0, high: 0, rev: 0 };
    stats[pic].active++;
    if (isHigh) stats[pic].high++;
    if (isRev) stats[pic].rev++;
  });

  // Hanya tampilkan meja yang memiliki tiket aktif > 0
  const deskList = Object.values(stats)
    .filter(d => d.active > 0)
    .sort((a, b) => b.active - a.active);

  grid.innerHTML = "";

  deskList.forEach(d => {
    const loadPct = Math.min(100, Math.round((d.active / 8) * 100));
    const card = document.createElement("div");
    card.className = "ticket-card p-5 cursor-pointer flex flex-col justify-between gap-4 group";
    card.onclick = () => window.openV2MemberDesk(d.name);

    const avatarSrc = picAvatarMap[d.name.toUpperCase()] || "";
    const avatarBadge = avatarSrc
      ? '<img src="' + avatarSrc + '" class="w-11 h-11 rounded-2xl object-cover border border-amber-500/40 shrink-0 shadow-md">'
      : '<div class="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-amber-300 font-black text-base flex items-center justify-center shrink-0 group-hover:bg-amber-500 group-hover:text-zinc-950 transition">' + d.name.charAt(0).toUpperCase() + '</div>';

    const bHigh = d.high > 0 ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">' + d.high + ' High</span>' : "";
    const bRev = d.rev > 0 ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">' + d.rev + ' Revisi</span>' : "";
    const bSafe = (!d.high && !d.rev) ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">Aman</span>' : "";

    card.innerHTML =
      '<div class="flex items-center justify-between gap-3">' +
        '<div class="flex items-center gap-3 min-w-0">' +
          avatarBadge +
          '<div class="min-w-0"><div class="text-sm font-extrabold text-white truncate group-hover:text-amber-300 transition">' + d.name + '</div><div class="text-[11px] text-slate-400">Meja Kerja Desainer</div></div>' +
        '</div>' +
        '<div class="text-right shrink-0"><div class="text-xl font-black text-white">' + d.active + '</div><div class="text-[10px] text-slate-400 uppercase tracking-wider">Aktif</div></div>' +
      '</div>' +
      '<div class="space-y-2">' +
        '<div class="flex items-center justify-between text-[10px] text-slate-400"><span>Beban Antrean</span><span>' + d.active + ' tiket</span></div>' +
        '<div class="w-full h-1.5 rounded-full bg-white/[0.08] overflow-hidden"><div class="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400" style="width:' + loadPct + '%"></div></div>' +
      '</div>' +
      '<div class="flex items-center justify-between pt-2 border-t border-white/[0.08]">' +
        '<div class="flex items-center gap-1.5 flex-wrap">' + bHigh + bRev + bSafe + '</div>' +
        '<span class="text-xs font-bold text-amber-400 group-hover:translate-x-1 transition">Buka Meja →</span>' +
      '</div>';
    grid.appendChild(card);
  });

  // Kartu "Belum Di-assign" juga hanya tampil jika antrean masuk > 0
  if (unassignedCount > 0) {
    const unCard = document.createElement("div");
    unCard.className = "ticket-card p-5 cursor-pointer flex flex-col justify-between gap-4 group";
    unCard.onclick = () => window.openV2UnassignedDesk();
    unCard.innerHTML =
      '<div class="flex items-center justify-between gap-3">' +
        '<div class="flex items-center gap-3 min-w-0">' +
          '<div class="w-11 h-11 rounded-2xl bg-white/[0.06] border border-white/[0.15] text-slate-300 font-black text-base flex items-center justify-center shrink-0">?</div>' +
          '<div class="min-w-0"><div class="text-sm font-extrabold text-white truncate">Belum Di-assign</div><div class="text-[11px] text-slate-400">Antrean Masuk Baru</div></div>' +
        '</div>' +
        '<div class="text-right shrink-0"><div class="text-xl font-black text-amber-400">' + unassignedCount + '</div><div class="text-[10px] text-slate-400 uppercase">Menunggu</div></div>' +
      '</div>' +
      '<div class="flex items-center justify-between pt-2 border-t border-white/[0.08]">' +
        '<span class="text-[11px] text-slate-400">' + (unassignedHigh > 0 ? unassignedHigh + ' tiket High' : 'Siap dibagikan') + '</span>' +
        '<span class="text-xs font-bold text-amber-400 group-hover:translate-x-1 transition">Lihat Antrean →</span>' +
      '</div>';
    grid.appendChild(unCard);
  }
};

window.switchV2BoardMode = function(mode) {
  document.body.classList.toggle("v2-mode-all-active", mode === "all");
  window.__v2BoardMode = mode;
  const desksGrid = document.getElementById("v2-team-desks-grid");
  const ticketsContainer = document.getElementById("ticket-grid") || document.getElementById("ticket-list");
  const btnDesks = document.getElementById("v2-mode-desks-btn");
  const btnAll = document.getElementById("v2-mode-all-btn");
  const backBtn = document.getElementById("v2-back-to-desks-btn");

  const activePill = "px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-zinc-950 shadow transition cursor-pointer";
  const idlePill = "px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer";

  if (mode === "desks") {
    if (typeof selectPicFilter === "function") selectPicFilter("ALL");
    window.renderV2TeamDesks();
    desksGrid?.classList.remove("hidden");
    ticketsContainer?.classList.add("hidden");
    if (btnDesks) btnDesks.className = activePill;
    if (btnAll) btnAll.className = idlePill;
    backBtn?.classList.add("hidden");
    const bc = document.getElementById("v2-bc-lbl");
    if (bc) bc.innerText = "Meja Tim";
  } else {
    desksGrid?.classList.add("hidden");
    ticketsContainer?.classList.remove("hidden");
    if (btnDesks) btnDesks.className = idlePill;
    if (btnAll) btnAll.className = activePill;
  }
};

window.openV2MemberDesk = function(picName) {
  window.switchV2BoardMode("all");
  if (typeof selectPicFilter === "function") selectPicFilter(picName);
  else {
    const opt = Array.from(document.querySelectorAll("#pic-menu button, #pic-dropdown-menu button")).find(b => b.innerText.toUpperCase().includes(picName.toUpperCase()));
    if (opt) opt.click();
  }
  document.getElementById("v2-back-to-desks-btn")?.classList.remove("hidden");
  const bc = document.getElementById("v2-bc-lbl");
  if (bc) bc.innerText = "Meja " + picName;
};

window.openV2UnassignedDesk = function() {
  window.switchV2BoardMode("all");
  const btn = Array.from(document.querySelectorAll("#view-dashboard button")).find(b => /belum di-assign/i.test(b.innerText));
  if (btn) btn.click();
  document.getElementById("v2-back-to-desks-btn")?.classList.remove("hidden");
  const bc = document.getElementById("v2-bc-lbl");
  if (bc) bc.innerText = "Belum Di-assign";
};

setInterval(() => {
  if (window.__v2BoardMode === "desks" && Array.isArray(allTickets) && allTickets.length > 0) {
    const desksGrid = document.getElementById("v2-team-desks-grid");
    const ticketsContainer = document.getElementById("ticket-grid") || document.getElementById("ticket-list");
    if (desksGrid && desksGrid.innerHTML.trim() === "") window.switchV2BoardMode("desks");
    else if (ticketsContainer && !ticketsContainer.classList.contains("hidden")) ticketsContainer.classList.add("hidden");
  }
}, 600);


setInterval(() => {
  let u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
  if (!u) {
    try { u = JSON.parse(localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user") || "null"); } catch (e) {}
  }
  if (!u) return;
  const img = document.getElementById("v2-av-img");
  const init = document.getElementById("v2-av-init");
  const nameEl = document.getElementById("v2-u-name");
  const roleEl = document.getElementById("v2-u-role");
  if (nameEl) nameEl.innerText = u.nama || u.username || "User";
  if (roleEl) roleEl.innerText = u.role || "MEMBER";
  if (img && init) {
    if (u.avatar && String(u.avatar).startsWith("data:image")) {
      if (img.src !== u.avatar) img.src = u.avatar;
      img.classList.remove("hidden");
      init.classList.add("hidden");
    } else {
      init.innerText = (u.nama || u.username || "U").charAt(0).toUpperCase();
      img.classList.add("hidden");
      init.classList.remove("hidden");
    }
  }
}, 500);


(function autoFetchAllUserAvatarsForDesks() {
  if (window.__fetchedDeskAvatars) return;
  window.__fetchedDeskAvatars = true;

  const gasUrl = (typeof GAS_URL !== "undefined") ? GAS_URL : (typeof SCRIPT_URL !== "undefined" ? SCRIPT_URL : "");
  if (!gasUrl) return;

  fetch(gasUrl + "?type=users")
    .then(r => r.json())
    .then(data => {
      const list = Array.isArray(data) ? data : (Array.isArray(data.users) ? data.users : []);
      if (list.length > 0) {
        window.allUsersList = list;
        try { localStorage.setItem("designhub_users_cache", JSON.stringify(list)); } catch (e) {}
        if (window.__v2BoardMode === "desks" && typeof window.renderV2TeamDesks === "function") {
          window.renderV2TeamDesks();
        }
      }
    })
    .catch(() => {});
})();


window.__v2PendingAvatarBase64 = null;

window.openV2ProfileEditor = function() {
  let u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
  if (!u) {
    try { u = JSON.parse(localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user") || "null"); } catch (e) {}
  }
  if (!u) return;

  window.__v2PendingAvatarBase64 = u.avatar || "";
  const namaInp = document.getElementById("v2-edit-nama");
  const userInp = document.getElementById("v2-edit-username");
  const prevImg = document.getElementById("v2-edit-av-preview");
  const prevInit = document.getElementById("v2-edit-av-init");

  if (namaInp) namaInp.value = u.nama || "";
  if (userInp) userInp.value = u.username || "";
  if (prevInit) prevInit.innerText = (u.nama || u.username || "U").charAt(0).toUpperCase();

  if (prevImg && prevInit) {
    if (u.avatar && String(u.avatar).startsWith("data:image")) {
      prevImg.src = u.avatar;
      prevImg.classList.remove("hidden");
      prevInit.classList.add("hidden");
    } else {
      prevImg.classList.add("hidden");
      prevInit.classList.remove("hidden");
    }
  }
  document.getElementById("v2-profile-edit-modal")?.classList.remove("hidden");
};

window.previewV2EditAvatar = function(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(ev) {
    const imgObj = new Image();
    imgObj.onload = function() {
      const canvas = document.createElement("canvas");
      const maxSize = 180;
      let w = imgObj.width, h = imgObj.height;
      if (w > h) { if (w > maxSize) { h = Math.round(h * maxSize / w); w = maxSize; } }
      else { if (h > maxSize) { w = Math.round(w * maxSize / h); h = maxSize; } }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(imgObj, 0, 0, w, h);
      const compressed = canvas.toDataURL("image/jpeg", 0.82);

      window.__v2PendingAvatarBase64 = compressed;
      const prevImg = document.getElementById("v2-edit-av-preview");
      const prevInit = document.getElementById("v2-edit-av-init");
      if (prevImg && prevInit) {
        prevImg.src = compressed;
        prevImg.classList.remove("hidden");
        prevInit.classList.add("hidden");
      }
    };
    imgObj.src = ev.target.result;
  };
  reader.readAsDataURL(file);
};

window.saveV2ProfileChanges = async function() {
  let u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
  if (!u) {
    try { u = JSON.parse(localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user") || "null"); } catch (e) {}
  }
  if (!u) return;

  const newNama = (document.getElementById("v2-edit-nama")?.value || "").trim();
  const newUsername = (document.getElementById("v2-edit-username")?.value || "").trim().replace(/\s+/g, "");
  const newAvatar = window.__v2PendingAvatarBase64 || u.avatar || "";

  if (!newNama || !newUsername) {
    if (typeof showToast === "function") showToast("Nama tampilan dan username tidak boleh kosong!", "error");
    return;
  }

  const btn = document.getElementById("v2-save-profile-btn");
  if (btn) { btn.disabled = true; btn.innerText = "Menyimpan..."; }

  const oldUsername = u.username;
  u.nama = newNama;
  u.username = newUsername;
  u.avatar = newAvatar;

  if (typeof currentUser !== "undefined" && currentUser) {
    currentUser.nama = newNama;
    currentUser.username = newUsername;
    currentUser.avatar = newAvatar;
  }

  try {
    if (localStorage.getItem("designhub_user")) localStorage.setItem("designhub_user", JSON.stringify(u));
    if (sessionStorage.getItem("designhub_user")) sessionStorage.setItem("designhub_user", JSON.stringify(u));
  } catch (e) {}

  // Kirim pembaruan ke Google Apps Script agar sinkron ke database akun masing-masing
  const gasUrl = (typeof GAS_URL !== "undefined") ? GAS_URL : (typeof SCRIPT_URL !== "undefined" ? SCRIPT_URL : "");
  if (gasUrl) {
    try {
      await fetch(gasUrl, {
        method: "POST",
        body: JSON.stringify({
          action: "update_profile",
          oldUsername: oldUsername,
          username: newUsername,
          nama: newNama,
          avatar: newAvatar
        })
      });
    } catch (e) {}
  }

  // Perbarui UI Sidebar & Kartu Meja Tim seketika
  if (typeof window.renderV2TeamDesks === "function" && window.__v2BoardMode === "desks") {
    window.renderV2TeamDesks();
  }
  if (typeof updateProfileUI === "function") updateProfileUI();

  if (btn) { btn.disabled = false; btn.innerText = "Simpan & Sync"; }
  document.getElementById("v2-profile-edit-modal")?.classList.add("hidden");
  if (typeof showToast === "function") showToast("Profil, avatar & username berhasil diperbarui!");
};

// Kaitkan klik pada foto profil di pojok kiri atas sidebar agar langsung membuka Pengaturan Profil
document.addEventListener("click", (e) => {
  const sbProf = e.target.closest("#v2-sidebar > div:first-child > div:first-child");
  if (sbProf && !sbProf.title) sbProf.title = "Klik untuk Edit Profil & Avatar";
  if (sbProf) {
    e.stopPropagation();
    window.openV2ProfileEditor();
  }
});

setTimeout(() => {
    const p = document.querySelector("#v2-sidebar > div:first-child > div:first-child");
    if (p) {
      p.title = "Klik untuk Edit Profil, Avatar & Username";
      p.style.cursor = "pointer";
    }
  }, 500);

(function replaceRadarEmojiV2() {
    const rb = document.getElementById("radar-btn");
    if (rb && rb.innerHTML.includes("🔥")) {
      rb.innerHTML = rb.innerHTML.replace("🔥", '<svg class="w-3.5 h-3.5 text-amber-400 inline mr-1" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>');
    }
  })();






(function bindV2TopFilterActiveStates() {
  window.__v2ActiveTopFilter = null;

  function syncTopPills() {
    const dash = document.getElementById("view-dashboard");
    if (!dash) return;

    const topBtns = Array.from(dash.querySelectorAll("button")).filter(b => {
      if (b.closest("#v2-desk-hub-bar") || b.closest("#v2-team-desks-grid") || b.closest("#ticket-grid")) return false;
      return true;
    });

    topBtns.forEach(b => {
      const txt = (b.innerText || "").trim();

      // Tombol dropdown PIC menyala jika bukan "Semua PIC" dan bukan "Filter per PIC"
      if (b.id === "pic-dropdown-btn" || /PIC/i.test(txt)) {
        const isPicFiltered = !/semua pic|filter per pic/i.test(txt);
        b.classList.toggle("v2-pill-active", isPicFiltered);
        return;
      }

      // Cek apakah tombol ini yang sedang aktif dipilih
      let key = "";
      if (/radar/i.test(txt)) key = "radar";
      else if (/belum di-assign/i.test(txt)) key = "unassigned";
      else if (/selesai/i.test(txt)) key = "done";
      else if (/canceled/i.test(txt)) key = "canceled";

      if (key) {
        b.classList.toggle("v2-pill-active", window.__v2ActiveTopFilter === key);
      }
    });
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("#view-dashboard button");
    if (!btn) return;
    if (btn.closest("#v2-desk-hub-bar") || btn.closest("#v2-team-desks-grid") || btn.closest("#ticket-grid")) return;

    const txt = (btn.innerText || "").trim();
    let clickedKey = "";
    if (/radar/i.test(txt)) clickedKey = "radar";
    else if (/belum di-assign/i.test(txt)) clickedKey = "unassigned";
    else if (/selesai/i.test(txt)) clickedKey = "done";
    else if (/canceled/i.test(txt)) clickedKey = "canceled";

    if (clickedKey) {
      window.__v2ActiveTopFilter = (window.__v2ActiveTopFilter === clickedKey) ? null : clickedKey;
      if (window.__v2BoardMode === "desks" && typeof window.switchV2BoardMode === "function") {
        window.switchV2BoardMode("all");
      }
      syncTopPills();
    }
  }, true);

  // Jika user klik "Meja Tim" atau "Semua Tiket" untuk reset, bersihkan status filter atas
  const origSwitch = window.switchV2BoardMode;
  if (typeof origSwitch === "function") {
    window.switchV2BoardMode = function(mode) {
      if (mode === "desks") window.__v2ActiveTopFilter = null;
      origSwitch(mode);
      syncTopPills();
    };
  }

  // Jika user membuka "Lihat Antrean" dari kartu Meja Tim Belum Di-assign, nyalakan pil Belum Di-assign
  const origUnassigned = window.openV2UnassignedDesk;
  if (typeof origUnassigned === "function") {
    window.openV2UnassignedDesk = function() {
      if (typeof isRadarActive !== "undefined" && isRadarActive) document.getElementById("radar-btn")?.click();
      origUnassigned();
      window.__v2ActiveTopFilter = "unassigned";
      syncTopPills();
    };
  }

  setInterval(syncTopPills, 250);
})();


(function enforceExclusiveTopFilters() {
  if (window.__v2ExclusiveFilterBound) return;
  window.__v2ExclusiveFilterBound = true;

  document.addEventListener("click", (e) => {
    if (e.isTrusted === false) return; // Abaikan klik programatik internal
    const btn = e.target.closest("#view-dashboard button");
    if (!btn) return;
    if (btn.closest("#v2-desk-hub-bar") || btn.closest("#v2-team-desks-grid") || btn.closest("#ticket-grid")) return;

    const txt = (btn.innerText || "").trim();
    const isRadar = /radar/i.test(txt);
    const isOther = /belum di-assign|selesai|canceled/i.test(txt);

    // Jika klik Belum Di-assign / Selesai / Canceled saat Radar sedang aktif -> matikan Radar otomatis
    if (isOther && window.__v2ActiveTopFilter === "radar") {
      const radarBtn = document.getElementById("radar-btn");
      if (radarBtn) radarBtn.click();
    }
    // Jika klik Radar saat Belum Di-assign / Selesai / Canceled sedang aktif -> matikan filter tersebut otomatis
    if (isRadar && window.__v2ActiveTopFilter && window.__v2ActiveTopFilter !== "radar") {
      const prevBtn = Array.from(document.querySelectorAll("#view-dashboard button")).find(b => b.classList.contains("v2-pill-active"));
      if (prevBtn && prevBtn !== btn) prevBtn.click();
    }
  }, true);
})();



(function syncV2FilterIndicatorClarity() {
  const hubBar = document.getElementById("v2-desk-hub-bar");
  if (hubBar && !document.getElementById("v2-active-filter-badge")) {
    const badge = document.createElement("div");
    badge.id = "v2-active-filter-badge";
    badge.className = "hidden items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-500/50 text-xs font-bold text-amber-300";
    hubBar.insertBefore(badge, document.getElementById("v2-back-to-desks-btn"));
  }

  setInterval(() => {
    const dash = document.getElementById("view-dashboard");
    if (!dash) return;

    const af = typeof activeFilter !== "undefined" ? String(activeFilter) : "Semua";
    const radar = typeof isRadarOnly !== "undefined" ? Boolean(isRadarOnly) : false;

    const isUnassigned = /unassigned|belum/i.test(af);
    const isCompleted = af === "COMPLETED" || /selesai/i.test(af);
    const isCanceled = af === "CANCELED" || /cancel/i.test(af);
    const isPicSelected = af !== "Semua" && !isUnassigned && !isCompleted && !isCanceled;

    const labels = [];
    if (radar) labels.push("Deadline Radar");
    if (isUnassigned) labels.push("Belum Di-assign");
    else if (isCompleted) labels.push("Selesai");
    else if (isCanceled) labels.push("Canceled");
    else if (isPicSelected) labels.push("PIC: " + af);

    const topBtns = Array.from(dash.querySelectorAll("button")).filter(b => !b.closest("#v2-desk-hub-bar") && !b.closest("#v2-team-desks-grid") && !b.closest("#ticket-grid") && !b.closest("#pic-dropdown-menu"));

    // Sinkronkan indikator aktif pada masing-masing baris di dalam #pic-dropdown-menu
    const menuItems = document.querySelectorAll("#pic-dropdown-menu button");
    menuItems.forEach(item => {
      const itemLabel = (item.querySelector("span")?.innerText || item.innerText || "").trim();
      const matchAll = (af === "Semua" && /^semua pic$/i.test(itemLabel));
      const matchPic = (isPicSelected && itemLabel.toUpperCase() === af.toUpperCase());
      if (matchAll || matchPic) item.setAttribute("data-v2-active", "1");
      else item.removeAttribute("data-v2-active");
    });
    topBtns.forEach(b => {
      const txt = (b.innerText || "").trim();
      let on = false;
      if (/radar/i.test(txt)) on = radar;
      else if (/belum di-assign/i.test(txt)) on = isUnassigned;
      else if (/selesai/i.test(txt)) on = isCompleted;
      else if (/canceled/i.test(txt)) on = isCanceled;
      else if (b.id === "pic-dropdown-btn" || /PIC/i.test(txt)) on = isPicSelected;

      if (on) b.setAttribute("data-v2-active", "1");
      else b.removeAttribute("data-v2-active");
    });

    // Sinkronkan status aktif tombol di dalam Filter Lanjutan (Divisi, Jenis Konten, Prioritas)
    const advPanel = document.getElementById("adv-filter-panel");
    if (advPanel) {
      const divVal = typeof advDivisiFilter !== "undefined" ? String(advDivisiFilter) : "ALL";
      const konVal = typeof advKontenFilter !== "undefined" ? String(advKontenFilter) : "ALL";
      const priVal = typeof advPrioFilter !== "undefined" ? String(advPrioFilter).toUpperCase() : "ALL";

      if (divVal !== "ALL") labels.push("Divisi: " + divVal);
      if (konVal !== "ALL") labels.push("Konten: " + konVal);
      if (priVal !== "ALL") labels.push("Prioritas: " + priVal);

      advPanel.querySelectorAll("button").forEach(b => {
        if (b.closest("#divisi-menu") || b.closest("#konten-menu") || b.closest("#prio-menu")) return;
        const txt = (b.innerText || "").trim();
        let on = false;
        if (b.id === "divisi-dropdown-btn" || /divisi/i.test(txt)) on = divVal !== "ALL";
        else if (b.id === "konten-dropdown-btn" || /konten/i.test(txt)) on = konVal !== "ALL";
        else if (/^high/i.test(txt)) on = priVal === "HIGH";
        else if (/^medium/i.test(txt)) on = priVal === "MEDIUM";
        else if (/^low/i.test(txt)) on = priVal === "LOW";

        if (on) b.setAttribute("data-v2-active", "1");
        else b.removeAttribute("data-v2-active");
      });
    }

    const badgeEl = document.getElementById("v2-active-filter-badge");
    if (badgeEl) {
      if (labels.length > 0 && window.__v2BoardMode === "all") {
        badgeEl.classList.remove("hidden");
        badgeEl.classList.add("flex");
        badgeEl.innerHTML = '<span>Filter Aktif: ' + labels.join(" + ") + '</span>';
      } else {
        badgeEl.classList.add("hidden");
        badgeEl.classList.remove("flex");
      }
    }
  }, 150);
})();


window.startV2Rollback = function(targetUrl) {
  try {
    localStorage.removeItem("dh_v2_installed");
    sessionStorage.setItem("dh_manual_rollback", "1");
    document.cookie = "dh_v2_installed=; max-age=0; path=/";
    document.cookie = "dh_manual_rollback=1; max-age=86400; path=/; SameSite=Lax";
  } catch (e) {}
  try { localStorage.removeItem("dh_v2_installed"); sessionStorage.setItem("dh_manual_rollback", "1"); } catch (e) {}
  try { sessionStorage.setItem("dh_manual_rollback", "1"); } catch (e) {}
  const scr = document.getElementById("dh-transition-screen");
  const step = document.getElementById("dh-trans-step");
  const bar = document.getElementById("dh-trans-bar");
  const pct = document.getElementById("dh-trans-pct");
  if (!scr) { window.location.href = targetUrl; return; }

  scr.classList.remove("hidden");
  const steps = [
    { p: 28, t: "Menyiapkan rollback ke Classic v1.0..." },
    { p: 68, t: "Memulihkan top navigation bar & board klasik..." },
    { p: 100, t: "Selesai! Membuka Classic v1..." }
  ];
  let i = 0;
  const timer = setInterval(() => {
    const cur = steps[i];
    if (bar) bar.style.width = cur.p + "%";
    if (pct) pct.innerText = cur.p + "%";
    if (step) step.innerText = cur.t;
    i++;
    if (i >= steps.length) {
      clearInterval(timer);
      setTimeout(() => { window.location.href = targetUrl; }, 400);
    }
  }, 500);
};

window.__v2TourIdx = 0;
const V2_TOUR_STEPS = [
  {
    title: "1. Sidebar Kiri & Panah Pelebar",
    desc: "Seluruh menu Workspace, Live Chat, Notifikasi, Broadcast, dan Settings sekarang rapi di sisi kiri. Klik kapsul panah di tengah garis sidebar untuk memperlebar label menu.",
    target: "#v2-sidebar"
  },
  {
    title: "2. Edit Avatar, Nama & Username Mandiri",
    desc: "Klik foto profil Anda di pojok kiri atas sidebar kapan saja untuk mengganti foto profil, nama tampilan, atau username yang langsung tersinkron ke seluruh tim.",
    target: "#v2-sidebar > div:first-child > div:first-child"
  },
  {
    title: "3. Meja Tim (Team Desk Hub)",
    desc: "Halaman utama menampilkan kartu meja kerja tiap desainer yang aktif beserta beban antreannya. Klik kartu nama desainer untuk langsung masuk ke antreannya, atau klik 'Semua Tiket' untuk melihat keseluruhan.",
    target: "#v2-desk-hub-bar"
  },
  {
    title: "4. Kembali ke Classic (v1) Kapan Saja",
    desc: "Jika Anda sudah terbiasa dengan tampilan lama, klik tombol 'Classic (v1)' di pojok kiri bawah sidebar untuk rollback seketika tanpa kehilangan data.",
    target: "#v2-sidebar a, #v2-sidebar > div:last-child"
  }
];

function clearV2TourHighlights() {
  document.querySelectorAll(".v2-tour-highlight").forEach(el => el.classList.remove("v2-tour-highlight"));
  document.querySelectorAll(".v2-tour-parent-lift").forEach(el => el.classList.remove("v2-tour-parent-lift"));
}

function getActiveV2TourSteps() {
  let u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
  if (!u) {
    try { u = JSON.parse(localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user") || "null"); } catch (e) {}
  }
  const isReq = u && String(u.role || "").trim().toUpperCase() === "REQUESTER";

  if (isReq) {
    return [
      {
        title: "1. Navigasi Cepat & Panah Pelebar",
        desc: "Seluruh menu Request Saya, form + Request Desain, Live Chat dengan tim desain, dan Notifikasi progres tiket ada di sisi kiri. Klik panah di tengah garis sidebar untuk memperlebar label menu.",
        target: "#v2-sidebar"
      },
      {
        title: "2. Pengaturan Profil & Avatar Mandiri",
        desc: "Klik foto profil Anda di pojok kiri atas sidebar kapan saja untuk mengganti foto profil, nama tampilan, atau username Anda.",
        target: "#v2-sidebar > div:first-child > div:first-child"
      },
      { target: "#v2-myreq-stats", title: "3. Pantau Status Request Anda", desc: "Klik kartu status (Semua Request, Unassigned, On Progress, Revision, Done) di atas untuk menyaring progres tiket Anda maupun rekan Satu Divisi." }, { target: "#v2-myreq-new-btn", title: "4. Ajukan Request Desain Baru", desc: "Klik tombol + Buat Request Baru untuk mengisi brief desain baru, memilih divisi, serta memantau sisa kuota High Priority bulan ini." }
    ];
  }

  return V2_TOUR_STEPS;
}

window.renderV2BotTourStep = function() {
  clearV2TourHighlights();
  const stepsList = getActiveV2TourSteps();
  const st = stepsList[window.__v2TourIdx];
  if (!st) return;

  const titleEl = document.getElementById("v2-tour-title");
  const descEl = document.getElementById("v2-tour-desc");
  const cntEl = document.getElementById("v2-tour-counter");
  const prevBtn = document.getElementById("v2-tour-prev");
  const nextBtn = document.getElementById("v2-tour-next");
  const dotsEl = document.getElementById("v2-tour-dots");

  if (titleEl) titleEl.innerText = st.title;
  if (descEl) descEl.innerText = st.desc;
  if (cntEl) cntEl.innerText = "Langkah " + (window.__v2TourIdx + 1) + " dari " + getActiveV2TourSteps().length;
  if (prevBtn) prevBtn.style.visibility = window.__v2TourIdx === 0 ? "hidden" : "visible";
  if (nextBtn) nextBtn.innerText = window.__v2TourIdx === getActiveV2TourSteps().length - 1 ? "Mulai Pakai v2 ✓" : "Lanjut →";

  if (dotsEl) {
    dotsEl.innerHTML = getActiveV2TourSteps().map((_, idx) =>
      '<span class="h-1.5 rounded-full transition-all ' + (idx === window.__v2TourIdx ? 'w-5 bg-amber-400' : 'w-1.5 bg-white/20') + '"></span>'
    ).join("");
  }

  const targetEl = document.querySelector(st.target);
  if (targetEl) targetEl.classList.add("v2-tour-highlight");
  if (targetEl && targetEl.closest("#v2-sidebar")) {
    document.getElementById("v2-sidebar")?.classList.add("v2-tour-parent-lift");
  }
  const sb = document.getElementById("v2-sidebar");
  if (sb) sb.scrollTop = 0;
  if (st.target === "#v2-sidebar") {
    document.getElementById("v2-edge-toggle-btn")?.classList.add("v2-tour-highlight");
  }
};

window.openV2BotTour = function() { if (!window.__manualGuideClicked) return;
  window.__v2TourIdx = 0;
  document.getElementById("v2-bot-tour-overlay")?.classList.remove("hidden");
  window.renderV2BotTourStep();
};

window.stepV2BotTour = function(dir) {
  const next = window.__v2TourIdx + dir;
  if (next < 0) return;
  if (next >= getActiveV2TourSteps().length) {
    window.closeV2BotTour();
    return;
  }
  window.__v2TourIdx = next;
  window.renderV2BotTourStep();
};

window.closeV2BotTour = function() {
  clearV2TourHighlights();
  document.getElementById("v2-bot-tour-overlay")?.classList.add("hidden");
  try {
    localStorage.setItem("designhub_v2_tour_done", "1");
    document.cookie = "designhub_v2_tour_done=1; max-age=31536000; path=/; SameSite=Lax";
  } catch (e) {}
};

// Otomatis jalankan Bot Tour saat pertama kali masuk v2 (atau lewat parameter ?tour=1 dari update v1)
setTimeout(() => {
  const params = new URLSearchParams(window.location.search);
}, 900);


document.addEventListener("click", (e) => {
  const panduanBtn = e.target.closest("#ai-guide-bubble button, #ai-guide-bubble a, #ai-guide-bubble [onclick], #ai-guide-bubble div, #ai-guide-bubble span");
  if (!panduanBtn) return;
  if (/panduan/i.test(panduanBtn.innerText || "")) { window.__manualGuideClicked = true;
    e.preventDefault();
    e.stopImmediatePropagation();
    document.getElementById("ai-guide-bubble")?.classList.add("hidden");
    if (typeof window.openV2BotTour === "function") window.openV2BotTour();
  }
}, true);

requestAnimationFrame(() => document.body.classList.add("v2-ready"));

(function advPanelAutoSwitchAll() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest("#adv-filter-panel button");
      if (!btn) return;
      if (btn.id === "divisi-dropdown-btn" || btn.id === "konten-dropdown-btn" || btn.id === "prio-dropdown-btn") return;
      if (window.__v2BoardMode === "desks" && typeof window.switchV2BoardMode === "function") {
        window.switchV2BoardMode("all");
      }
    }, true);
  })();


(function hookV2AdvAndPrioPillsDirect() {
  function syncAdvAndPrioGlow() {
    const divVal = typeof advDivisiFilter !== "undefined" ? String(advDivisiFilter) : "ALL";
    const konVal = typeof advKontenFilter !== "undefined" ? String(advKontenFilter) : "ALL";
    const priVal = typeof advPrioFilter !== "undefined" ? String(advPrioFilter).toUpperCase() : "ALL";

    ["HIGH", "MEDIUM", "LOW"].forEach(p => {
      const btn = document.getElementById("prio-btn-" + p);
      if (!btn) return;
      if (priVal === p) btn.setAttribute("data-v2-active", "1");
      else btn.removeAttribute("data-v2-active");
    });

    const divBtn = document.querySelector("#divisi-dropdown-wrapper > button");
    if (divBtn) {
      if (divVal !== "ALL") divBtn.setAttribute("data-v2-active", "1");
      else divBtn.removeAttribute("data-v2-active");
    }

    const konBtn = document.querySelector("#konten-dropdown-wrapper > button");
    if (konBtn) {
      if (konVal !== "ALL") konBtn.setAttribute("data-v2-active", "1");
      else konBtn.removeAttribute("data-v2-active");
    }
  }

  // Dengarkan klik langsung pada pil High/Medium/Low & opsi menu Divisi/Konten
  document.addEventListener("click", (e) => {
    const prioBtn = e.target.closest("#prio-btn-HIGH, #prio-btn-MEDIUM, #prio-btn-LOW");
    const optBtn = e.target.closest("#divisi-menu button, #konten-menu button");

    if (prioBtn || optBtn) {
      setTimeout(() => {
        if (window.__v2BoardMode === "desks" && typeof window.switchV2BoardMode === "function") {
          window.switchV2BoardMode("all");
        }
        syncAdvAndPrioGlow();
      }, 20);
    }
  }, true);

  setInterval(syncAdvAndPrioGlow, 200);
})();


(function injectV2InsightsMenu() {
  function attach() {
    if (document.getElementById("v2-t-insights")) return;
    const repBtn = document.getElementById("v2-t-report");
    if (!repBtn || !repBtn.parentElement) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "v2-t-insights";
    btn.title = "Insights";
    btn.className = "w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-slate-400 hover:text-white hover:bg-white/[0.05] cursor-pointer";
    btn.innerHTML = '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M18 20V10M12 20V4M6 20v-6"/></svg><span class="v2-lbl whitespace-nowrap">Insights</span>';
    btn.onclick = function(e) {
      e.stopPropagation();
      document.getElementById("notif-dropdown-menu")?.classList.add("hidden");
      document.getElementById("profile-dropdown")?.classList.add("hidden");
      if (typeof window.closeV2ChatDrawer === "function") window.closeV2ChatDrawer();
      toggleInsights();
    };

    repBtn.insertAdjacentElement("afterend", btn);
  }

  attach();
  setTimeout(attach, 300);
  setTimeout(attach, 1000);
})();


(function enhanceMultiAssetLinksInModal() {
  if (window.__multiLinkObserverBound) return;
  window.__multiLinkObserverBound = true;

  function splitAndRenderLinks() {
    const modal = document.getElementById("ticket-detail-modal") || document.querySelector(".fixed.inset-0:not(.hidden)");
    if (!modal) return;

    modal.querySelectorAll("a[href]").forEach(a => {
      const rawHref = decodeURIComponent(a.getAttribute("href") || "");
      // Jika satu href berisi lebih dari 1 URL (dipisah baris baru, spasi, atau koma)
      const urls = rawHref.match(/https?:\/\/[^\s,]+/g);
      if (urls && urls.length > 1 && !a.dataset.splitDone) {
        a.dataset.splitDone = "1";
        const parent = a.parentElement;
        if (!parent) return;

        const wrap = document.createElement("div");
        wrap.className = "flex flex-wrap gap-2 mt-1";
        urls.forEach((u, idx) => {
          const itemLink = document.createElement("a");
          itemLink.href = u;
          itemLink.target = "_blank";
          itemLink.rel = "noopener noreferrer";
          itemLink.className = a.className;
          itemLink.innerText = "Buka Link " + (idx + 1);
          wrap.appendChild(itemLink);
        });
        a.replaceWith(wrap);
      }
    });
  }

  setInterval(splitAndRenderLinks, 350);
})();


(function bindAutoPriorityFromDeadline() {
  if (window.__autoPrioBound) return;
  window.__autoPrioBound = true;

  function findPrioritySelect() {
    const form = document.getElementById("request-form") || document.getElementById("view-form");
    if (!form) return null;
    return Array.from(form.querySelectorAll("select")).find(sel => {
      const opts = Array.from(sel.options).map(o => (o.value + " " + o.text).toLowerCase());
      return opts.some(t => t.includes("high")) && opts.some(t => t.includes("medium")) && opts.some(t => t.includes("low"));
    });
  }

  function findDeadlineInput() {
    const form = document.getElementById("request-form") || document.getElementById("view-form");
    if (!form) return null;
    return form.querySelector('input[type="date"]');
  }

  function syncPriorityWithDate(dateInput) {
    const prioSel = findPrioritySelect();
    if (!prioSel || !dateInput || !dateInput.value) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const parts = dateInput.value.split("-");
    if (parts.length !== 3) return;
    const target = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    target.setHours(0, 0, 0, 0);

    const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
    let targetLevel = "Low";
    if (diffDays <= 3) targetLevel = "High";
    else if (diffDays <= 5) targetLevel = "Medium";
    else targetLevel = "Low";

    // Pilih option yang sesuai tanpa mengubah value yang dikirim ke Google Sheets
    const matchedOpt = Array.from(prioSel.options).find(o =>
      o.value.toLowerCase() === targetLevel.toLowerCase() ||
      o.text.toLowerCase().includes(targetLevel.toLowerCase())
    );
    if (matchedOpt) {
      prioSel.value = matchedOpt.value;
      prioSel.dispatchEvent(new Event("change", { bubbles: true }));
    }

    // Kunci dropdown agar tidak diubah manual oleh requester (tetap terbaca saat form submit)
    prioSel.style.pointerEvents = "none";
    prioSel.style.opacity = "0.9";
    prioSel.title = "Otomatis ditentukan dari tanggal deadline (" + (diffDays <= 0 ? "Hari ini/Terlewat" : "H+" + diffDays) + ")";
  }

  document.addEventListener("change", (e) => {
    if (e.target && e.target.matches('#request-form input[type="date"], #view-form input[type="date"]')) {
      syncPriorityWithDate(e.target);
    }
  }, true);

  document.addEventListener("input", (e) => {
    if (e.target && e.target.matches('#request-form input[type="date"], #view-form input[type="date"]')) {
      syncPriorityWithDate(e.target);
    }
  }, true);

  // Kunci juga saat form baru dibuka sebelum tanggal diisi
  setInterval(() => {
    const prioSel = findPrioritySelect();
    const dateInp = findDeadlineInput();
    if (prioSel) {
      prioSel.style.pointerEvents = "none";
      if (dateInp && dateInp.value) syncPriorityWithDate(dateInp);
    }
  }, 600);
})();




window.selectRegRole = function(role) {
  const inp = document.getElementById("reg-role-input");
  const divWrap = document.getElementById("reg-divisi-wrapper");
  const desNote = document.getElementById("reg-designer-note");
  const btnReq = document.getElementById("reg-role-btn-REQUESTER");
  const btnDes = document.getElementById("reg-role-btn-PENDING_DESIGNER");
  if (inp) inp.value = role;

  const activeCls = "py-2.5 px-3 rounded-xl text-xs font-extrabold border border-amber-500/60 bg-amber-500/20 text-amber-300 transition cursor-pointer";
  const idleCls = "py-2.5 px-3 rounded-xl text-xs font-semibold border border-white/15 bg-white/5 text-zinc-400 hover:text-white transition cursor-pointer";

  if (btnReq) btnReq.className = (role === "REQUESTER") ? activeCls : idleCls;
  if (btnDes) btnDes.className = (role === "PENDING_DESIGNER") ? activeCls : idleCls;
  if (divWrap) divWrap.classList.toggle("hidden", role !== "REQUESTER");
  if (desNote) desNote.classList.toggle("hidden", role !== "PENDING_DESIGNER");
};

(function syncDivisiOptionsToRegister() {
  function populateRegDivisi() {
    const regSel = document.getElementById("reg-divisi-select");
    if (!regSel) return;

    // Ambil daftar divisi langsung dari dropdown Divisi Pemohon di Form Request (yang bersumber dari Spreadsheet)
    const reqDivisiSel = Array.from(document.querySelectorAll("#request-form select, #view-form select")).find(s =>
      /divisi/i.test(s.id || "") || /divisi/i.test(s.name || "") || Array.from(s.options).some(o => /socmed|marketing|hrd|operasional|finance/i.test(o.text))
    );

    const divisiSet = new Set();
    if (reqDivisiSel) {
      Array.from(reqDivisiSel.options).forEach(opt => {
        const val = (opt.value || opt.text || "").trim();
        if (val && !/pilih divisi|--/i.test(val)) divisiSet.add(val);
      });
    }

    // Tambahkan juga divisi unik dari riwayat tiket Spreadsheet jika sudah dimuat
    if (Array.isArray(allTickets)) {
      allTickets.forEach(t => {
        const d = String(t.divisi || t.divisiPemohon || "").trim();
        if (d && d !== "-" && !/pilih/i.test(d)) divisiSet.add(d);
      });
    }

    if (divisiSet.size > 0 && regSel.options.length <= 1) {
      regSel.innerHTML = '<option value="">-- Pilih Divisi Anda --</option>' +
        Array.from(divisiSet).sort().map(d => '<option value="' + d + '">' + d + '</option>').join("");
    }
  }

  populateRegDivisi();
  setInterval(populateRegDivisi, 1000);

  // Sisipkan role & divisi otomatis ke payload saat form register dikirim & simpan ke profil lokal
  document.addEventListener("submit", (e) => {
    if (e.target && e.target.id === "register-form") {
      const role = document.getElementById("reg-role-input")?.value || "REQUESTER";
      const divisi = document.getElementById("reg-divisi-select")?.value || "";
      if (role === "REQUESTER" && !divisi) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (typeof showToast === "function") showToast("Silakan pilih Divisi Pemohon terlebih dahulu!", "error");
        return;
      }
      try {
        localStorage.setItem("dh_pending_reg_meta", JSON.stringify({ role: role, divisi: divisi }));
      } catch (err) {}
    }
  }, true);

  // Otomatis isi kolom Divisi Pemohon di Form Request saat Requester membuka form
  setInterval(() => {
    let meta = null;
    try { meta = JSON.parse(localStorage.getItem("dh_pending_reg_meta") || "null"); } catch (e) {}
    const u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    const userDiv = (u && u.divisi) ? u.divisi : (meta && meta.divisi ? meta.divisi : "");
    if (!userDiv) return;

    const reqDivisiSel = Array.from(document.querySelectorAll("#request-form select, #view-form select")).find(s =>
      /divisi/i.test(s.id || "") || /divisi/i.test(s.name || "")
    );
    if (reqDivisiSel && !reqDivisiSel.value) {
      const match = Array.from(reqDivisiSel.options).find(o => o.value.toLowerCase() === userDiv.toLowerCase());
      if (match) reqDivisiSel.value = match.value;
    }
  }, 1200);
})();


setInterval(() => {
  const u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
  if (u && /PENDING/i.test(String(u.role || ""))) {
    if (typeof showToast === "function") {
      showToast("Akun Tim Desainer Anda masih menunggu aktivasi role oleh Admin.", "error");
    }
    if (typeof logoutUser === "function") logoutUser();
  }
}, 1500);


(function ensureRegisteredRequesterActive() {
  if (window.__reqActiveGuardBound) return;
  window.__reqActiveGuardBound = true;

  document.addEventListener("submit", (e) => {
    if (e.target && e.target.id === "register-form") {
      const role = document.getElementById("reg-role-input")?.value || "REQUESTER";
      const divisi = document.getElementById("reg-divisi-select")?.value || "";
      const uname = (e.target.querySelector('input[type="text"]:nth-of-type(2), input[placeholder*="spasi"]')?.value || "").trim().toLowerCase();
      if (role === "REQUESTER" && divisi && uname) {
        try {
          const map = JSON.parse(localStorage.getItem("dh_auto_requesters") || "{}");
          map[uname] = { role: "REQUESTER", divisi: divisi };
          localStorage.setItem("dh_auto_requesters", JSON.stringify(map));
        } catch (err) {}
      }
    }
  }, true);

  setInterval(() => {
    const u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    if (!u || !u.username) return;
    try {
      const map = JSON.parse(localStorage.getItem("dh_auto_requesters") || "{}");
      const rec = map[String(u.username).toLowerCase()];
      if (rec && /PENDING/i.test(String(u.role || ""))) {
        u.role = "REQUESTER";
        u.divisi = rec.divisi;
        if (localStorage.getItem("designhub_user")) localStorage.setItem("designhub_user", JSON.stringify(u));
        if (sessionStorage.getItem("designhub_user")) sessionStorage.setItem("designhub_user", JSON.stringify(u));
      }
    } catch (e) {}
  }, 500);
})();


(function autoActivateRequesterOnBackend() {
  if (window.__reqBackendSyncBound) return;
  window.__reqBackendSyncBound = true;

  document.addEventListener("submit", (e) => {
    if (!e.target || e.target.id !== "register-form") return;
    const role = document.getElementById("reg-role-input")?.value || "REQUESTER";
    const divisi = document.getElementById("reg-divisi-select")?.value || "";
    const inputs = Array.from(e.target.querySelectorAll("input"));
    const nama = (inputs[0]?.value || "").trim();
    const username = (inputs[1]?.value || "").trim();

    if (role === "REQUESTER" && username) {
      const gasUrl = (typeof GAS_URL !== "undefined") ? GAS_URL : (typeof SCRIPT_URL !== "undefined" ? SCRIPT_URL : "");
      if (gasUrl) {
        // Setelah GAS menyimpan baris baru (jeda 1.2 detik), langsung aktifkan role menjadi REQUESTER di Spreadsheet
        setTimeout(() => {
          fetch(gasUrl, {
            method: "POST",
            body: JSON.stringify({
              action: "update_role",
              username: username,
              role: "REQUESTER",
              newRole: "REQUESTER",
              divisi: divisi,
              nama: nama
            })
          }).catch(() => {});
        }, 1200);
      }
    }
  }, true);
})();


(function setupRequesterReceiptAndAutofill() {
  if (window.__reqPart1Done) return;
  window.__reqPart1Done = true;

  function getUser() {
    let u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    if (!u) {
      try { u = JSON.parse(localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user") || "null"); } catch (e) {}
    }
    return u;
  }

  // 1. Auto-fill Nama Pemohon & Divisi saat Requester membuka Form Request
  setInterval(() => {
    const u = getUser();
    if (!u) return;
    const form = document.getElementById("request-form");
    if (!form) return;

    const nameInp = form.querySelector('input[placeholder*="Nama"], input[name*="pemohon"], input[id*="pemohon"]');
    if (nameInp && !nameInp.value && u.nama) nameInp.value = u.nama;

    if (u.divisi) {
      const divSel = Array.from(form.querySelectorAll("select")).find(s => /divisi/i.test(s.id || s.name || ""));
      if (divSel && !divSel.value) {
        const opt = Array.from(divSel.options).find(o => o.value.toLowerCase() === String(u.divisi).toLowerCase());
        if (opt) divSel.value = opt.value;
      }
    }
  }, 1000);

  // 2. Bangun Modal Struk Nomor Tiket (muncul hanya SETELAH nomor resmi diterima dari Spreadsheet)
  function ensureReceiptModal() {
    if (document.getElementById("v2-ticket-receipt-modal")) return;
    const ov = document.createElement("div");
    ov.id = "v2-ticket-receipt-modal";
    ov.className = "hidden fixed inset-0 z-[980] flex items-center justify-center p-4";

    const box = document.createElement("div");
    box.className = "w-full max-w-md p-6 sm:p-7 space-y-5 text-center relative";

    const head = document.createElement("div");
    head.className = "space-y-1";
    head.innerHTML = '<span class="inline-block px-3 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">Tiket Resmi Terdaftar</span><h3 class="text-lg font-extrabold text-white pt-1">Nomor Tiket Anda</h3><p class="text-xs text-slate-400">Simpan atau salin kode tiket ini untuk memantau progres desain</p>';
    box.appendChild(head);

    const codeCard = document.createElement("div");
    codeCard.className = "p-4 rounded-2xl bg-white/[0.05] border border-amber-500/40 flex items-center justify-between gap-3";
    codeCard.innerHTML = '<div class="text-left"><div class="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Kode Tiket</div><div id="v2-receipt-ticket-id" class="text-2xl font-black text-amber-400 tracking-wide">BB-00000</div></div>';

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-xs font-bold transition cursor-pointer";
    copyBtn.innerText = "Salin Kode";
    copyBtn.onclick = () => {
      const txt = (document.getElementById("v2-receipt-ticket-id")?.innerText || "").trim();
      if (txt) navigator.clipboard?.writeText(txt);
      if (typeof showToast === "function") showToast("Nomor tiket " + txt + " berhasil disalin!");
    };
    codeCard.appendChild(copyBtn);
    box.appendChild(codeCard);

    const sumBox = document.createElement("div");
    sumBox.id = "v2-receipt-summary";
    sumBox.className = "text-left p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-1.5 text-xs text-slate-300";
    box.appendChild(sumBox);

    const btnRow = document.createElement("div");
    btnRow.className = "flex items-center gap-2.5 pt-1";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "flex-1 py-2.5 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 text-xs font-bold cursor-pointer transition";
    closeBtn.innerText = "Tutup";
    closeBtn.onclick = () => ov.classList.add("hidden");

    const trackBtn = document.createElement("button");
    trackBtn.type = "button";
    trackBtn.className = "flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold shadow-lg shadow-amber-500/25 cursor-pointer transition";
    trackBtn.innerText = "Pantau Request Saya";
    trackBtn.onclick = () => {
      ov.classList.add("hidden");
      if (typeof window.goV2Page === "function") window.goV2Page("board");
      if (typeof window.switchV2BoardMode === "function") window.switchV2BoardMode("my_requests");
    };

    btnRow.appendChild(closeBtn);
    btnRow.appendChild(trackBtn);
    box.appendChild(btnRow);
    ov.appendChild(box);
    document.body.appendChild(ov);
  }

  window.showV2TicketReceipt = function(ticketObj) { return;
    ensureReceiptModal();
    const modal = document.getElementById("v2-ticket-receipt-modal");
    const idEl = document.getElementById("v2-receipt-ticket-id");
    const sumEl = document.getElementById("v2-receipt-summary");
    if (!modal || !idEl) return;

    const tid = ticketObj.id || ticketObj.noTiket || "BB-BARU";
    idEl.innerText = tid;

    try {
      const saved = JSON.parse(localStorage.getItem(getV2ScopedStorageKey("dh_my_tickets")) || "[]");
      if (tid && !saved.includes(tid)) {
        saved.push(tid);
        localStorage.setItem(getV2ScopedStorageKey("dh_my_tickets"), JSON.stringify(saved));
      }
    } catch (e) {}

    if (sumEl) {
      sumEl.innerHTML =
        '<div class="flex justify-between"><span class="text-slate-400">Jenis Konten</span><span class="font-bold text-white">' + (ticketObj.jenisKonten || "-") + '</span></div>' +
        '<div class="flex justify-between"><span class="text-slate-400">Deadline</span><span class="font-bold text-amber-300">' + (ticketObj.deadline || "-") + '</span></div>' +
        '<div class="flex justify-between"><span class="text-slate-400">Prioritas</span><span class="font-bold text-white">' + (ticketObj.urgency || "-") + '</span></div>';
    }
    modal.classList.remove("hidden");
  };

  let prevCount = null;
  let waitingServerTicket = false;
  document.addEventListener("submit", (e) => {
    if (e.target && e.target.id === "request-form") {
      waitingServerTicket = true;
      prevCount = Array.isArray(allTickets) ? allTickets.length : 0;
    }
  }, true);

  setInterval(() => {
    if (waitingServerTicket && Array.isArray(allTickets) && prevCount !== null && allTickets.length > prevCount) {
      waitingServerTicket = false;
      const newest = allTickets[allTickets.length - 1];
      if (newest) window.showV2TicketReceipt(newest);
    }
  }, 500);
})();


(function setupRequesterMyRequestsView() {
  if (window.__reqPart2Done) return;
  window.__reqPart2Done = true;

  function getUser() {
    let u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    if (!u) {
      try { u = JSON.parse(localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user") || "null"); } catch (e) {}
    }
    return u;
  }

  function ensureContainerAndButtons() {
    const desksGrid = document.getElementById("v2-team-desks-grid");
    if (desksGrid && !document.getElementById("v2-my-requests-container")) {
      const c = document.createElement("div");
      c.id = "v2-my-requests-container";
      c.className = "hidden max-w-7xl mx-auto px-4 sm:px-6 pb-12 space-y-6";
      desksGrid.insertAdjacentElement("afterend", c);
    }

    const bar = document.getElementById("v2-desk-hub-bar");
    if (!bar) return;
    const pillGroup = bar.querySelector("div:first-child");
    if (pillGroup && !document.getElementById("v2-mode-myreq-btn")) {
      const myBtn = document.createElement("button");
      myBtn.type = "button";
      myBtn.id = "v2-mode-myreq-btn";
      myBtn.innerText = "Request Saya";
      myBtn.className = "px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer";
      myBtn.onclick = () => window.switchV2BoardMode("my_requests");
      pillGroup.insertBefore(myBtn, pillGroup.firstChild);
    }

    if (!document.getElementById("v2-quick-new-req-btn")) {
      const qBtn = document.createElement("button");
      qBtn.type = "button";
      qBtn.id = "v2-quick-new-req-btn";
      qBtn.className = "px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold shadow-lg shadow-amber-500/20 transition cursor-pointer";
      qBtn.innerText = "+ Buat Request Baru";
      qBtn.onclick = () => { if (typeof window.goV2Page === "function") window.goV2Page("request"); };
      bar.appendChild(qBtn);
    }
  }

  window.__v2MyReqFilter = window.__v2MyReqFilter || "ALL";

  window.__v2MyReqLimit = window.__v2MyReqLimit || 30;
  window.loadMoreV2MyReq = function() {
    window.__v2MyReqLimit = (window.__v2MyReqLimit || 30) + 30;
    window.renderV2MyRequestsDashboard();
  };
  window.setV2MyReqFilter = function(flt) {
    window.__v2MyReqFilter = flt;
    window.__v2MyReqLimit = 30;
    window.renderV2MyRequestsDashboard();
  };

  window.renderV2MyRequestsDashboard = function() {
    ensureContainerAndButtons();
    const wrap = document.getElementById("v2-my-requests-container");
    if (!wrap || !Array.isArray(allTickets)) return;

    const u = getUser();
    const userName = String((u && (u.nama || u.username)) || "").trim().toLowerCase();
    let resolvedDiv = String((u && u.divisi) || "").trim();
    if (!resolvedDiv && Array.isArray(allTickets) && allTickets.length > 0) {
      const sampleDivTicket = allTickets.find(x => x && x.divisi && String(x.divisi).trim() !== "");
      if (sampleDivTicket) resolvedDiv = String(sampleDivTicket.divisi).trim();
    }
    const userDiv = resolvedDiv.toLowerCase();

    let savedIds = [];
    let savedEmails = [];
    try { savedIds = JSON.parse(localStorage.getItem(getV2ScopedStorageKey("dh_my_tickets")) || "[]"); } catch (e) {}
    try { savedEmails = JSON.parse(localStorage.getItem(getV2ScopedStorageKey("dh_my_emails")) || "[]"); } catch (e) {}

    const myTickets = allTickets.filter(t => {
      const tid = String(t.ticket_id || t.id || "").trim();
      const emailPemohon = String(t.email || "").trim().toLowerCase();
      const divisi = String(t.divisi || "").trim().toLowerCase();
      const uLogin = String((u && u.username) || "").trim().toLowerCase();
      const briefTxt = String(t.brief || "").toLowerCase();
      const uEmail = String((u && u.email) || "").trim().toLowerCase();

      const isMine = (tid && savedIds.includes(tid)) ||
        (uLogin && briefTxt.includes("[req:" + uLogin + "]")) ||
        (uLogin && uLogin.length >= 4 && emailPemohon && emailPemohon.split("@")[0] === uLogin) ||
        (uEmail && emailPemohon && emailPemohon === uEmail);

      if ((window.__v2MyReqScope || "MINE") === "MINE") return isMine;

      const isDiv = userDiv !== "" && divisi !== "" && (divisi === userDiv || divisi.includes(userDiv) || userDiv.includes(divisi));
      return isMine || isDiv;
    });

    // Klasifikasikan setiap tiket ke 4 kategori status + Canceled
    const classifyTicket = (t) => {
      const prog = String(t.progress || "Belum Dikerjakan");
      const pic = String(t.pic || "").trim();
      const hasPic = pic !== "" && pic !== "-" && !/belum|unassigned|none|null/i.test(pic);
      if (/cancel|batal/i.test(prog)) return "CANCELED";
      if (/selesai|done/i.test(prog)) return "DONE";
      if (/revisi|preview|acc/i.test(prog)) return "REVISION";
      if (hasPic || (/progress|sedang dikerjakan/i.test(prog) && !/belum/i.test(prog))) return "ON_PROGRESS";
      return "UNASSIGNED";
    };

    const countAll = myTickets.length;
    const countUnassigned = myTickets.filter(t => classifyTicket(t) === "UNASSIGNED").length;
    const countProgress = myTickets.filter(t => classifyTicket(t) === "ON_PROGRESS").length;
    const countRevision = myTickets.filter(t => classifyTicket(t) === "REVISION").length;
    const countDone = myTickets.filter(t => classifyTicket(t) === "DONE").length;

    const curFilter = window.__v2MyReqFilter || "ALL";
    const visibleTickets = curFilter === "ALL"
      ? myTickets
      : myTickets.filter(t => classifyTicket(t) === curFilter);

    wrap.innerHTML = "";

    // 5 Kartu Filter Interaktif (Semua, Unassigned, On Progress, Revision, Done)
    const statItems = [
      { key: "ALL", label: "Semua Request", count: countAll, badge: "Semua", numCls: "text-white", badgeCls: "bg-white/10 text-slate-200 border-white/20" },
      { key: "UNASSIGNED", label: "Unassigned", count: countUnassigned, badge: "Antrean", numCls: "text-slate-200", badgeCls: "bg-slate-500/15 text-slate-300 border-slate-500/30" },
      { key: "ON_PROGRESS", label: "On Progress", count: countProgress, badge: "Dikerjakan", numCls: "text-amber-400", badgeCls: "bg-amber-500/15 text-amber-300 border-amber-500/35" },
      { key: "REVISION", label: "Revision", count: countRevision, badge: "Preview", numCls: "text-orange-400", badgeCls: "bg-orange-500/15 text-orange-300 border-orange-500/35" },
      { key: "DONE", label: "Done", count: countDone, badge: "Selesai", numCls: "text-emerald-400", badgeCls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35" }
    ];

    const statsGrid = document.createElement("div");
    statsGrid.className = "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5";

    statItems.forEach(st => {
      const isSelected = curFilter === st.key;
      const btnCard = document.createElement("button");
      btnCard.type = "button";
      btnCard.onclick = () => window.setV2MyReqFilter(st.key);
      btnCard.className = "ticket-card p-4 text-left flex flex-col justify-between gap-2 cursor-pointer transition " +
        (isSelected ? "ring-2 ring-amber-400/80 bg-amber-500/15" : "opacity-85 hover:opacity-100");
      if (isSelected) btnCard.setAttribute("data-v2-myreq-active", "1");

      btnCard.innerHTML =
        '<div class="flex items-center justify-between gap-2 w-full">' +
          '<span class="text-xs text-slate-300 font-bold">' + st.label + '</span>' +
          '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold border ' + st.badgeCls + '">' + st.badge + '</span>' +
        '</div>' +
        '<div class="text-2xl font-black ' + st.numCls + '">' + st.count + '</div>';
      statsGrid.appendChild(btnCard);
    });
    wrap.appendChild(statsGrid);

    if (visibleTickets.length === 0) {
      const emptyBox = document.createElement("div");
      emptyBox.className = "ticket-card p-10 text-center space-y-2";
      emptyBox.innerHTML = '<div class="text-sm font-bold text-white">Tidak ada request pada kategori ini</div><p class="text-xs text-slate-400">Pilih kartu status lain di atas atau klik <strong>+ Buat Request Baru</strong> untuk mengajukan desain.</p>';
      wrap.appendChild(emptyBox);
      return;
    }

    const cardsGrid = document.createElement("div");
    cardsGrid.className = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4";
    const statusLabels = ["1. Unassigned (Antrean)", "2. On Progress", "3. Revision / Preview", "4. Done (Selesai)"];

    const reversedAll = [...visibleTickets].reverse();
    const curLimit = window.__v2MyReqLimit || 30;
    const slicedTickets = reversedAll.slice(0, curLimit);
    slicedTickets.forEach(t => {
      const tid = String(t.ticket_id || t.id || "-").trim();
      const prog = String(t.progress || "Belum Dikerjakan");
      const pic = String(t.pic || "").trim();
      const hasPic = pic !== "" && pic !== "-" && !/belum|unassigned|none|null/i.test(pic);
      const dl = t.deadline || "-";
      const judul = String(t.brief || t.jenis_konten || "Request Desain").replace(/\[Req:[^\]]+\]/gi, "").trim();
      const jenis = String(t.jenis_konten || "-").trim();
      const outLinks = typeof window.extractTicketOutputLinks === "function" ? window.extractTicketOutputLinks(t) : [];
      const cat = classifyTicket(t);

      let stepNum = 1;
      if (cat === "CANCELED") stepNum = 0;
      else if (cat === "DONE") stepNum = 4;
      else if (cat === "REVISION") stepNum = 3;
      else if (cat === "ON_PROGRESS") stepNum = 2;

      const bars = cat === "CANCELED"
        ? '<span class="h-1.5 w-full rounded-full bg-rose-500/50"></span>'
        : [1, 2, 3, 4].map(n =>
            '<span class="h-1.5 flex-1 rounded-full ' + (n <= stepNum ? 'bg-amber-400' : 'bg-white/10') + '"></span>'
          ).join("");

      const card = document.createElement("div");
      card.className = "ticket-card p-5 space-y-3.5 flex flex-col justify-between cursor-pointer group";
      card.setAttribute("data-v2-req-tid", tid);

      card.innerHTML =
        '<div class="flex items-center justify-between gap-2">' +
          '<span class="px-2.5 py-1 rounded-lg font-mono text-xs font-extrabold bg-amber-500/15 text-amber-300 border border-amber-500/35">' + tid + '</span>' +
          '<span class="text-[11px] font-bold text-amber-300/90">DL: ' + dl + '</span>' +
        '</div>' +
        '<div class="space-y-1.5">' +
          '<div class="text-[11px] font-semibold text-slate-400">' + (t.divisi || "-") + ' • ' + jenis + '</div>' +
          '<div class="text-xs text-slate-200 leading-relaxed line-clamp-3 bg-white/[0.03] p-2.5 rounded-xl border border-white/[0.06]">' + judul + '</div>' +
        '</div>' +
        '<div class="space-y-2 pt-2 border-t border-white/[0.08]">' +
          '<div class="flex items-center justify-between text-[11px]">' +
            '<span class="font-bold ' + (cat === "CANCELED" ? "text-rose-400" : "text-amber-300") + '">' + (cat === "CANCELED" ? "Dibatalkan (Canceled)" : statusLabels[stepNum - 1]) + '</span>' +
            '<span class="text-slate-400">PIC: <strong class="text-white">' + (hasPic ? pic : "Menunggu") + '</strong></span>' +
          '</div>' +
          '<div class="flex items-center gap-1.5">' + bars + '</div>' +
          (outLinks.length > 0
            ? '<div class="pt-1"><a href="' + outLinks[0] + '" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="inline-flex items-center justify-center w-full py-2 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/45 text-emerald-300 text-xs font-extrabold transition">Buka File Hasil Desain ↗</a></div>'
            : '') +
          '<div class="text-[11px] font-bold text-amber-400 pt-0.5 group-hover:translate-x-1 transition">Klik untuk lihat detail & progres ↗</div>' +
        '</div>';
      cardsGrid.appendChild(card);
    });

    wrap.appendChild(cardsGrid);
    if (reversedAll.length > slicedTickets.length) {
      const rem = reversedAll.length - slicedTickets.length;
      const moreWrap = document.createElement("div");
      moreWrap.className = "pt-2 pb-6 flex justify-center";
      const moreBtn = document.createElement("button");
      moreBtn.type = "button";
      moreBtn.onclick = () => window.loadMoreV2MyReq();
      moreBtn.className = "px-5 py-2.5 rounded-full text-xs font-extrabold bg-white/[0.06] hover:bg-amber-500/20 text-amber-300 border border-amber-500/35 transition cursor-pointer";
      moreBtn.innerText = "Muat 30 Tiket Sebelumnya (Sisa " + rem + " tiket)";
      moreWrap.appendChild(moreBtn);
      wrap.appendChild(moreWrap);
    }
  };

  const prevSwitch = window.switchV2BoardMode;
  window.switchV2BoardMode = function(mode) {
    ensureContainerAndButtons();
    const myView = document.getElementById("v2-my-requests-container");
    const desksGrid = document.getElementById("v2-team-desks-grid");
    const ticketsGrid = document.getElementById("ticket-grid");
    const btnMy = document.getElementById("v2-mode-myreq-btn");
    const btnDesks = document.getElementById("v2-mode-desks-btn");
    const btnAll = document.getElementById("v2-mode-all-btn");

    const activePill = "px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-zinc-950 shadow transition cursor-pointer";
    const idlePill = "px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer";

    if (mode === "my_requests") {
      window.__v2BoardMode = "my_requests";
      document.body.classList.remove("v2-mode-all-active");
      window.renderV2MyRequestsDashboard();
      if (myView) myView.classList.remove("hidden");
      if (desksGrid) desksGrid.classList.add("hidden");
      if (ticketsGrid) ticketsGrid.classList.add("hidden");
      if (btnMy) btnMy.className = activePill;
      if (btnDesks) btnDesks.className = idlePill;
      if (btnAll) btnAll.className = idlePill;
      document.getElementById("v2-back-to-desks-btn")?.classList.add("hidden");
      const bc = document.getElementById("v2-bc-lbl");
      if (bc) bc.innerText = "Request Saya";
    } else {
      if (myView) myView.classList.add("hidden");
      if (btnMy) btnMy.className = idlePill;
      if (typeof prevSwitch === "function") prevSwitch(mode);
    }
  };

  setInterval(() => {
    ensureContainerAndButtons();
    if (!window.__reqInitialModeSet && Array.isArray(allTickets) && allTickets.length > 0) {
      window.__reqInitialModeSet = true;
      const u = getUser();
      if (u && String(u.role || "").trim().toUpperCase() === "REQUESTER") {
        window.switchV2BoardMode("my_requests");
      }
    }
  }, 500);
})();


(function syncNativeReceiptAndRequesterEmail() {
  if (window.__nativeReceiptBound) return;
  window.__nativeReceiptBound = true;

  // Catat email pemohon yang diketik di Form Request agar akun Requester otomatis mengenali tiketnya
  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (!form) return;
    const emailInp = form.querySelector('input[type="email"], input[placeholder*="gmail"], input[placeholder*="email"]');
    if (emailInp && emailInp.value) {
      const em = emailInp.value.trim().toLowerCase();
      try {
        const emails = JSON.parse(localStorage.getItem(getV2ScopedStorageKey("dh_my_emails")) || "[]");
        if (!emails.includes(em)) {
          emails.push(em);
          localStorage.setItem(getV2ScopedStorageKey("dh_my_emails"), JSON.stringify(emails));
        }
      } catch (err) {}
    }
  }, true);

  // Perbarui isi modal "Brief Berhasil Terkirim!" begitu tiket terbaru dari server terbaca
  setInterval(() => {
    const allModals = Array.from(document.querySelectorAll(".fixed.inset-0:not(.hidden)"));
    const successModal = allModals.find(m => /Brief Berhasil Terkirim/i.test(m.innerText || ""));
    if (!successModal || !Array.isArray(allTickets) || allTickets.length === 0) return;

    // Ambil tiket paling baru (urutan terakhir atau ID BB terbesar)
    const sortedById = [...allTickets].sort((a, b) => {
      const na = parseInt(String(a.ticket_id || a.id || "0").replace(/\D/g, ""), 10) || 0;
      const nb = parseInt(String(b.ticket_id || b.id || "0").replace(/\D/g, ""), 10) || 0;
      return nb - na;
    });
    const latest = sortedById[0];
    const latestNum = latest ? (parseInt(String(latest.ticket_id || latest.id || "0").replace(/\D/g, ""), 10) || 0) : 0;
    const minExpected = window.__v2MaxTicketBeforeSubmit || 0;
    let tid = window.__v2LatestConfirmedTicketId || "";
    if (!tid && latestNum > minExpected) {
      tid = String(latest.ticket_id || latest.id || "").trim();
    }
    const displayTid = tid || "Memuat nomor tiket...";

    // Simpan ID tiket terbaru ke riwayat akun
    try {
      const saved = JSON.parse(localStorage.getItem(getV2ScopedStorageKey("dh_my_tickets")) || "[]");
      if (tid && !saved.includes(tid)) {
        saved.push(tid);
        localStorage.setItem(getV2ScopedStorageKey("dh_my_tickets"), JSON.stringify(saved));
      }
    } catch (e) {}

    // Sisipkan kotak Nomor Tiket + Tombol Salin tepat di atas ringkasan Divisi/Jenis Konten
    let ticketBanner = successModal.querySelector("#v2-inline-ticket-no");
    if (!ticketBanner) {
      const titleEl = Array.from(successModal.querySelectorAll("h2, h3, div")).find(el => el.innerText.trim() === "Brief Berhasil Terkirim!");
      if (titleEl && titleEl.parentElement) {
        ticketBanner = document.createElement("div");
        ticketBanner.id = "v2-inline-ticket-no";
        ticketBanner.className = "mt-4 p-3.5 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-between gap-3 text-left";
        ticketBanner.innerHTML =
          '<div><div class="text-[10px] uppercase tracking-wider text-amber-300/80 font-bold">Nomor Tiket Anda</div><div class="text-xl font-black text-amber-400 tracking-wide" id="v2-inline-tid-val">' + displayTid + '</div></div>' +
          '<button type="button" id="v2-inline-copy-btn" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-extrabold cursor-pointer transition">Salin Kode</button>';
        titleEl.parentElement.insertAdjacentElement("afterend", ticketBanner);

        ticketBanner.querySelector("#v2-inline-copy-btn").onclick = () => {
          const val = document.getElementById("v2-inline-tid-val")?.innerText || tid;
          navigator.clipboard?.writeText(val);
          if (typeof showToast === "function") showToast("Nomor tiket " + val + " berhasil disalin!");
        };
      }
    } else {
      const valEl = ticketBanner.querySelector("#v2-inline-tid-val");
      if (tid && valEl && valEl.innerText !== tid) valEl.innerText = tid;
    }

    // Arahkan tombol "Lihat Board Antrean" agar langsung membuka tab Request Saya untuk Requester
    const actionBtn = Array.from(successModal.querySelectorAll("button")).find(b => /Lihat Board Antrean/i.test(b.innerText || ""));
    if (actionBtn && !actionBtn.dataset.v2Bound) {
      actionBtn.dataset.v2Bound = "1";
      actionBtn.addEventListener("click", () => {
        setTimeout(() => {
          if (typeof window.switchV2BoardMode === "function") window.switchV2BoardMode("my_requests");
        }, 120);
      });
    }
  }, 300);
})();


document.addEventListener("submit", (e) => {
  if (e.target && e.target.id === "request-form") {
    window.__v2LatestConfirmedTicketId = "";
    let maxBefore = 0;
    if (Array.isArray(allTickets)) {
      allTickets.forEach(x => {
        const n = parseInt(String(x.ticket_id || x.id || "0").replace(/\D/g, ""), 10) || 0;
        if (n > maxBefore) maxBefore = n;
      });
    }
    window.__v2MaxTicketBeforeSubmit = maxBefore;
  }
}, true);




(function bindMyReqCardClickDelegation() {
  if (window.__myReqCardClickBound) return;
  window.__myReqCardClickBound = true;

  document.addEventListener("click", (e) => {
    if (e.target.closest("a")) return;
    const card = e.target.closest("[data-v2-req-tid]");
    if (!card) return;
    const tid = String(card.getAttribute("data-v2-req-tid") || "").trim();
    if (!tid) return;

    // 1. Coba panggil openBriefModal bawaan dulu
    try {
      if (typeof openBriefModal === "function") {
        openBriefModal(tid);
        const bm = document.getElementById("brief-modal");
        if (bm && !bm.classList.contains("hidden")) return;
      }
    } catch (err) {}

    // 2. Fallback mandiri 100% pasti terbuka jika #brief-modal berbeda ID
    const t = Array.isArray(allTickets) ? allTickets.find(x => String(x.ticket_id || x.id) === tid) : null;
    if (!t) return;

    let ov = document.getElementById("v2-req-detail-fallback");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "v2-req-detail-fallback";
      ov.className = "fixed inset-0 z-[990] flex items-center justify-center p-4 bg-black/75 backdrop-blur-xl";
      ov.onclick = (ev) => { if (ev.target === ov) ov.classList.add("hidden"); };
      document.body.appendChild(ov);
    }

    const outLinks = typeof window.extractTicketOutputLinks === "function" ? window.extractTicketOutputLinks(t) : [];
    const prog = String(t.progress || "Belum Dikerjakan");
    const pic = String(t.pic || "Belum Di-assign");

    ov.innerHTML =
      '<div class="w-full max-w-lg rounded-3xl bg-[#14141B]/95 border border-white/15 border-t-white/30 p-6 space-y-4 shadow-2xl text-left">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<div class="flex items-center gap-2">' +
            '<span class="px-2.5 py-1 rounded-lg font-mono text-xs font-extrabold bg-amber-500/15 text-amber-300 border border-amber-500/35">' + tid + '</span>' +
            '<span class="px-2.5 py-0.5 rounded-md text-xs font-bold bg-rose-500/15 text-rose-300 border border-rose-500/30">' + (t.urgency || "Normal") + '</span>' +
          '</div>' +
          '<button type="button" onclick="document.getElementById(\'v2-req-detail-fallback\').classList.add(\'hidden\')" class="w-8 h-8 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 flex items-center justify-center cursor-pointer">✕</button>' +
        '</div>' +
        '<div>' +
          '<h3 class="text-base font-extrabold text-white">' + (t.divisi || "-") + ' • ' + (t.jenis_konten || "-") + '</h3>' +
          '<p class="text-xs text-slate-400 mt-0.5">PIC: <strong class="text-white">' + pic + '</strong> | Deadline: <strong class="text-amber-300">' + (t.deadline || "-") + '</strong></p>' +
        '</div>' +
        '<div class="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.1] space-y-2">' +
          '<div class="flex items-center justify-between text-xs"><span class="text-slate-400 font-semibold">Status Pengerjaan</span><span class="font-extrabold text-amber-300">' + prog + '</span></div>' +
          (outLinks.length > 0
            ? '<div class="pt-1 flex flex-wrap gap-2">' + outLinks.map((u, i) => '<a href="' + u + '" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/45 text-emerald-300 text-xs font-extrabold">Buka File Hasil ' + (outLinks.length > 1 ? (i + 1) : "Desain") + ' ↗</a>').join("") + '</div>'
            : '<div class="text-[11px] text-slate-400">Link hasil desain akan muncul di sini setelah diunggah oleh PIC desainer.</div>') +
        '</div>' +
        '<div class="space-y-1.5">' +
          '<div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Detail Brief & Copywriting</div>' +
          '<div class="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] text-xs text-slate-200 whitespace-pre-wrap max-h-48 overflow-y-auto">' + (t.brief || "-") + '</div>' +
        '</div>' +
        '<div class="grid grid-cols-2 gap-2.5 pt-1">' +
          (t.link_asset && /^https?:\/\//i.test(String(t.link_asset).trim())
            ? '<a href="' + String(t.link_asset).trim().split(/\s+/)[0] + '" target="_blank" rel="noopener noreferrer" class="py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-center text-xs font-bold text-white">Buka Asset ↗</a>'
            : '<div class="py-2.5 px-3 rounded-xl bg-white/[0.03] border border-white/10 text-center text-xs text-slate-500">Tidak Ada Asset</div>') +
          (t.link_referensi && /^https?:\/\//i.test(String(t.link_referensi).trim())
            ? '<a href="' + String(t.link_referensi).trim().split(/\s+/)[0] + '" target="_blank" rel="noopener noreferrer" class="py-2.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/15 text-center text-xs font-bold text-white">Buka Referensi ↗</a>'
            : '<div class="py-2.5 px-3 rounded-xl bg-white/[0.03] border border-white/10 text-center text-xs text-slate-500">Tidak Ada Referensi</div>') +
        '</div>' +
      '</div>';
    ov.classList.remove("hidden");
  });
})();


(function applyRequesterRoleRestrictions() {
  if (window.__reqRestrictBound) return;
  window.__reqRestrictBound = true;

  function isReqUser() {
    let u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    if (!u) {
      try { u = JSON.parse(localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user") || "null"); } catch (e) {}
    }
    return u && String(u.role || "").trim().toUpperCase() === "REQUESTER";
  }

  function enforceRestrictions() {
  document.body.classList.toggle("v2-role-requester", isReqUser());

  const myReqTabBtn = document.getElementById("v2-mode-myreq-btn");
  const quickReqCta = document.getElementById("v2-quick-new-req-btn");
  if (!isReqUser()) {
    if (myReqTabBtn) myReqTabBtn.style.display = "none";
    if (quickReqCta) quickReqCta.style.display = "none";
    if (window.__v2BoardMode === "my_requests" && typeof window.switchV2BoardMode === "function") {
      window.switchV2BoardMode("desks");
    }
  } else {
    if (myReqTabBtn) myReqTabBtn.style.display = "";
    if (quickReqCta) quickReqCta.style.display = "";
  }

    if (!isReqUser()) return;

    // 1. Sembunyikan menu Monthly Report di sidebar kiri
    const repBtn = document.getElementById("v2-t-report");
    if (repBtn) repBtn.style.display = "none";
    const bcBtn = document.getElementById("v2-t-broadcast");
    if (bcBtn) bcBtn.style.display = "none";
    document.querySelectorAll("#v2-sidebar button, #v2-sidebar a").forEach(el => {
      if (/broadcast/i.test(el.innerText || "")) {
        el.style.setProperty("display", "none", "important");
      }
    });

    // Ubah label "Board Desainer" di sidebar kiri menjadi "Request Saya"
    const boardLbl = document.querySelector("#v2-t-board .v2-lbl");
    if (boardLbl && boardLbl.innerText !== "Request Saya") {
      boardLbl.innerText = "Request Saya";
    }

    // 2. Sembunyikan tombol tab "Meja Tim" di bar atas
    const desksBtn = document.getElementById("v2-mode-desks-btn");
    if (desksBtn) desksBtn.style.display = "none";

    // 3. Jika Requester mencoba membuka halaman Report atau mode Meja Tim, kembalikan ke Request Saya
    const vRep = document.getElementById("view-report");
    if (vRep && !vRep.classList.contains("hidden") && typeof window.goV2Page === "function") {
      window.goV2Page("board");
    }
    if (window.__v2BoardMode === "desks" && typeof window.switchV2BoardMode === "function") {
      window.switchV2BoardMode("my_requests");
    }

  // Khusus REQUESTER: sembunyikan baris filter atas saat di "Request Saya", tampilkan hanya saat di "Semua Tiket"
  const radarEl = document.getElementById("radar-btn");
  const hubBar = document.getElementById("v2-desk-hub-bar");
  let filterRow = radarEl ? radarEl.parentElement : null;
  while (filterRow && filterRow.parentElement && !filterRow.parentElement.contains(hubBar)) {
    filterRow = filterRow.parentElement;
  }
  const advPanelEl = document.getElementById("adv-filter-panel");

  if (filterRow) {
    if (isReqUser() && window.__v2BoardMode !== "all") {
      filterRow.style.display = "none";
      if (advPanelEl) advPanelEl.style.display = "none";
    } else {
      filterRow.style.display = "";
      if (advPanelEl && !advPanelEl.classList.contains("hidden")) advPanelEl.style.display = "";
    }
  }

  }

  enforceRestrictions();
  setInterval(enforceRestrictions, 300);
})();


(function autoLaunchTourOncePerDevice() { return; return;
  if (window.__v2AutoTourChecked) return;
  window.__v2AutoTourChecked = true;

  function isTourDoneLocally() {
    try {
      if (localStorage.getItem("designhub_v2_tour_done") === "1") return true;
    } catch (e) {}
    return document.cookie.split(";").some(c => c.trim() === "designhub_v2_tour_done=1");
  }

  // Pantau sampai layar login tertutup (user sudah masuk ke dashboard di laptopnya)
  const waitLoginDone = setInterval(() => {
    const loginScr = document.getElementById("login-screen");
    const isLoggedIn = !loginScr || loginScr.classList.contains("hidden") || loginScr.offsetParent === null;
    if (!isLoggedIn) return;

    clearInterval(waitLoginDone);
    if (!isTourDoneLocally()) {
      setTimeout(() => {
        if (!isTourDoneLocally() && typeof window.openV2BotTour === "function") {
          window.openV2BotTour();
        }
      }, 800);
    }
  }, 500);
})();


(function hookResetPicFilterOnBoardMode() {
  if (window.__resetPicOnModeBound) return;
  window.__resetPicOnModeBound = true;

  function resetToAllPic() {
    if (typeof activeFilter !== "undefined" && activeFilter !== "Semua") {
      if (typeof setPicFilter === "function") {
        setPicFilter("Semua");
      } else {
        activeFilter = "Semua";
        const lbl = document.getElementById("pic-dropdown-label") || document.querySelector("#pic-dropdown-btn span");
        if (lbl) lbl.innerText = "Semua PIC";
        if (typeof renderTickets === "function") renderTickets();
      }
    }
  }

  // Saat tombol tab "Meja Tim" atau "Semua Tiket" diklik langsung oleh user, reset filter PIC ke "Semua"
  document.addEventListener("click", (e) => {
    const modeBtn = e.target.closest("#v2-mode-desks-btn, #v2-mode-all-btn, #v2-back-to-desks-btn");
    if (modeBtn) {
      resetToAllPic();
    }
  }, true);
})();


(function migrateLegacyRequesterTickets() {
  if (window.__legacyReqMigrated) return;
  window.__legacyReqMigrated = true;

  setInterval(() => {
    let u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    if (!u) {
      try { u = JSON.parse(localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user") || "null"); } catch (e) {}
    }
    if (!u || String(u.role || "").trim().toUpperCase() !== "REQUESTER") return;

    const idKey = getV2ScopedStorageKey("dh_my_tickets");
    const emKey = getV2ScopedStorageKey("dh_my_emails");

    try {
      const oldIds = JSON.parse(localStorage.getItem("dh_my_submitted_tickets") || "[]");
      if (oldIds.length > 0) {
        const curIds = JSON.parse(localStorage.getItem(idKey) || "[]");
        const mergedIds = Array.from(new Set([...curIds, ...oldIds]));
        localStorage.setItem(idKey, JSON.stringify(mergedIds));
        localStorage.removeItem("dh_my_submitted_tickets");
      }
      const oldEms = JSON.parse(localStorage.getItem("dh_my_request_emails") || "[]");
      if (oldEms.length > 0) {
        const curEms = JSON.parse(localStorage.getItem(emKey) || "[]");
        const mergedEms = Array.from(new Set([...curEms, ...oldEms]));
        localStorage.setItem(emKey, JSON.stringify(mergedEms));
        localStorage.removeItem("dh_my_request_emails");
      }
    } catch (e) {}
  }, 600);
})();


document.addEventListener("submit", (e) => {
  if (!e.target || e.target.id !== "request-form") return;
  let u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
  if (!u) {
    try { u = JSON.parse(localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user") || "null"); } catch (err) {}
  }
  if (u && String(u.role || "").trim().toUpperCase() === "REQUESTER" && u.username) {
    const briefArea = e.target.querySelector("textarea");
    const tag = "[Req:" + String(u.username).trim().toLowerCase() + "]";
    if (briefArea && briefArea.value && !briefArea.value.includes(tag)) {
      briefArea.value = briefArea.value.trim() + "\n\n" + tag;
    }
  }
}, true);


window.__v2MyReqScope = window.__v2MyReqScope || "MINE";
window.setV2MyReqScope = function(s) { window.__v2MyReqScope = s; window.renderV2MyRequestsDashboard(); };

(function patchMineVsDivision() {
  const origRender = window.renderV2MyRequestsDashboard;
  if (typeof origRender !== "function" || origRender.__minePatched) return;

  window.renderV2MyRequestsDashboard = function() {
    const u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : JSON.parse(localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user") || "null");
    const uLogin = String((u && u.username) || "").trim().toLowerCase();
    const uName = String((u && u.nama) || "").trim().toLowerCase();
    let savedIds = [], savedEmails = [];
    try { savedIds = JSON.parse(localStorage.getItem(getV2ScopedStorageKey("dh_my_tickets")) || "[]"); } catch (e) {}
    try { savedEmails = JSON.parse(localStorage.getItem(getV2ScopedStorageKey("dh_my_emails")) || "[]"); } catch (e) {}

    const checkMine = (t) => {
      const tid = String(t.ticket_id || t.id || "").trim();
      const em = String(t.email || "").trim().toLowerCase();
      const br = String(t.brief || "").toLowerCase();
      const uEmail = String((u && u.email) || "").trim().toLowerCase();

      if (tid && savedIds.includes(tid)) return true;
      if (uLogin && br.includes("[req:" + uLogin + "]")) return true;
      if (uLogin && uLogin.length >= 4 && em && em.split("@")[0] === uLogin) return true;
      if (uEmail && em && em === uEmail) return true;
      return false;
    };

    let rawDiv = String((u && u.divisi) || "").trim();
    if (!rawDiv) {
      try {
        const m = JSON.parse(localStorage.getItem("dh_pending_reg_meta") || "null");
        if (m && m.divisi) rawDiv = String(m.divisi).trim();
      } catch (e) {}
    }
    if (!rawDiv && Array.isArray(allTickets) && allTickets.length > 0) {
      const sampleDivTicket = allTickets.find(x => x && x.divisi && String(x.divisi).trim() !== "");
      if (sampleDivTicket) rawDiv = String(sampleDivTicket.divisi).trim();
    }
    const uDiv = rawDiv.toLowerCase();

    const origAll = allTickets;
    if (window.__v2MyReqScope === "MINE") {
      allTickets = origAll.filter(checkMine);
    }
    origRender.apply(this, arguments);
    allTickets = origAll;

    const wrap = document.getElementById("v2-my-requests-container");
    if (!wrap) return;

    const divTickets = origAll.filter(t => checkMine(t) || (uDiv && String(t.divisi || "").toLowerCase().includes(uDiv)));
    const mineCount = divTickets.filter(checkMine).length;
    const scp = window.__v2MyReqScope;

    // scopeBar sudah digabung ke tab atas

    wrap.querySelectorAll("[data-v2-req-tid]").forEach(card => {
      const tid = card.getAttribute("data-v2-req-tid");
      const tObj = origAll.find(x => String(x.ticket_id || x.id) === tid);
      const topRow = card.querySelector("div:first-child");
      if (tObj && topRow && !topRow.querySelector(".v2-owner-tag")) {
        const isMine = checkMine(tObj);
        const tag = document.createElement("span");
        tag.className = "v2-owner-tag px-2 py-0.5 rounded-md text-[10px] font-extrabold " + (isMine ? "bg-amber-500/25 text-amber-200 border border-amber-500/50" : "bg-white/[0.06] text-slate-300 border border-white/15");
        tag.innerText = isMine ? "Milik Saya" : "Divisi";
        topRow.insertBefore(tag, topRow.lastElementChild);
      }
    });
  };
  window.renderV2MyRequestsDashboard.__minePatched = true;
})();


(function unifyRequesterTopTabs() {
  if (window.__v2UnifiedTabsDone) return;
  window.__v2UnifiedTabsDone = true;

  window.setV2RequesterTab = function(scp) {
    window.__v2MyReqScope = scp;
    window.switchV2BoardMode("my_requests");
  };

  setInterval(() => {
    const u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    const isReq = u && String(u.role || "").trim().toUpperCase() === "REQUESTER";
    const bar = document.getElementById("v2-desk-hub-bar");
    const myBtn = document.getElementById("v2-mode-myreq-btn");
    const allBtn = document.getElementById("v2-mode-all-btn");
    const wrap = document.getElementById("v2-my-requests-container");
    if (!isReq || !bar || !myBtn) return;

    // 1. Sembunyikan baris tumpukan kedua (Satu Divisi / Hanya Milik Saya) di dalam container
    if (wrap && wrap.firstElementChild && wrap.firstElementChild.querySelector("button[onclick*='setV2MyReqScope']")) {
      wrap.firstElementChild.style.display = "none";
    }

    // 2. Ubah tombol "Request Saya" menjadi "Milik Saya" & tambahkan tombol "Satu Divisi" sejajar di sebelahnya
    myBtn.innerText = "Milik Saya";
    myBtn.onclick = () => window.setV2RequesterTab("MINE");

    let divBtn = document.getElementById("v2-mode-divreq-btn");
    if (!divBtn && myBtn.parentElement) {
      divBtn = document.createElement("button");
      divBtn.type = "button";
      divBtn.id = "v2-mode-divreq-btn";
      divBtn.innerText = "Satu Divisi";
      divBtn.onclick = () => window.setV2RequesterTab("DIVISION");
      myBtn.insertAdjacentElement("afterend", divBtn);
    }

    // 3. Sinkronkan nyala aktif ketiga tab sejajar: Milik Saya | Satu Divisi | Semua Tiket
    const activePill = "px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-500 text-zinc-950 shadow transition cursor-pointer";
    const idlePill = "px-3.5 py-1.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white transition cursor-pointer";
    const mode = window.__v2BoardMode;
    const scp = window.__v2MyReqScope || "MINE";

    myBtn.className = (mode === "my_requests" && scp === "MINE") ? activePill : idlePill;
    if (divBtn) divBtn.className = (mode === "my_requests" && scp === "DIVISION") ? activePill : idlePill;
    if (allBtn) allBtn.className = (mode === "all") ? activePill : idlePill;
  }, 200);
})();


(function bindBotTanyaTimShortcut() {
  if (window.__tanyaTimBound) return;
  window.__tanyaTimBound = true;

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("#ai-guide-bubble button");
    if (!btn) return;
    if (/tanya tim/i.test(btn.innerText || "")) {
      e.preventDefault();
      e.stopImmediatePropagation();
      document.getElementById("ai-guide-bubble")?.classList.add("hidden");
      if (typeof window.openV2ChatDrawer === "function") {
        window.openV2ChatDrawer();
      }
    }
  }, true);
})();

(function setupRequesterNotifications() {
  if (window.__v2ReqNotifInstalled) return;
  window.__v2ReqNotifInstalled = true;

  function getReqUser() {
    let u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    if (!u) {
      try {
        const raw = localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user");
        if (raw) u = JSON.parse(raw);
      } catch (e) {}
    }
    return u;
  }

  function isReqAccount(u) {
    return u && String(u.role || "").trim().toUpperCase() === "REQUESTER";
  }

  function getMyScopedTickets(u) {
    if (!Array.isArray(allTickets)) return [];
    const uLogin = String((u && u.username) || "").trim().toLowerCase();
    const uName = String((u && u.nama) || "").trim().toLowerCase();
    const uDiv = String((u && u.divisi) || "").trim().toLowerCase();
    let savedIds = [], savedEmails = [];
    try { savedIds = JSON.parse(localStorage.getItem(getV2ScopedStorageKey("dh_my_tickets")) || "[]"); } catch (e) {}
    try { savedEmails = JSON.parse(localStorage.getItem(getV2ScopedStorageKey("dh_my_emails")) || "[]"); } catch (e) {}

    return allTickets.filter(t => {
      const tid = String(t.ticket_id || t.id || "").trim();
      const em = String(t.email || "").trim().toLowerCase();
      const br = String(t.brief || "").toLowerCase();
      const div = String(t.divisi || "").trim().toLowerCase();
      const mine = (tid && savedIds.includes(tid)) || (em && savedEmails.includes(em)) ||
        (uLogin && (em.split("@")[0] === uLogin || br.includes("[req:" + uLogin + "]"))) ||
        (uName.length >= 4 && em.split("@")[0] === uName);
      const sameDiv = uDiv !== "" && div !== "" && (div === uDiv || div.includes(uDiv) || uDiv.includes(div));
      return mine || sameDiv;
    }).reverse();
  }

  function describeTicketStatus(t) {
    const prog = String(t.progress || "Belum Dikerjakan").trim();
    const pic = String(t.pic || "").trim();
    const hasPic = pic !== "" && pic !== "-" && !/belum|unassigned|none|null/i.test(pic);
    if (/cancel|batal/i.test(prog)) {
      return { label: "Dibatalkan", detail: "Pengajuan tiket dibatalkan", cls: "bg-rose-500/15 text-rose-300 border-rose-500/35" };
    }
    if (/selesai|done/i.test(prog)) {
      return { label: "Selesai", detail: "Desain selesai oleh " + (hasPic ? pic : "Tim Desain"), cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/35" };
    }
    if (/revisi|preview|acc/i.test(prog)) {
      return { label: "Preview / Revisi", detail: "Tahap review bersama " + (hasPic ? pic : "Tim Desain"), cls: "bg-orange-500/15 text-orange-300 border-orange-500/35" };
    }
    if (hasPic || (/progress|sedang dikerjakan/i.test(prog) && !/belum/i.test(prog))) {
      return { label: "On Progress", detail: "Sedang dikerjakan oleh PIC: " + pic, cls: "bg-amber-500/15 text-amber-300 border-amber-500/35" };
    }
    return { label: "Menunggu PIC", detail: "Masuk antrean studio desain", cls: "bg-white/10 text-slate-300 border-white/20" };
  }

  function renderRequesterNotifPanel() {
    const u = getReqUser();
    if (!isReqAccount(u)) return;
    const menu = document.getElementById("notif-dropdown-menu");
    if (!menu) return;

    const myList = getMyScopedTickets(u);
    const seenKey = getV2ScopedStorageKey("dh_req_notif_seen");
    let seenMap = {};
    try { seenMap = JSON.parse(localStorage.getItem(seenKey) || "{}"); } catch (e) {}

    let unreadCount = 0;
    myList.forEach(t => {
      const tid = String(t.ticket_id || t.id || "").trim();
      const sig = String(t.pic || "") + "|" + String(t.progress || "");
      if (tid && seenMap[tid] !== sig) unreadCount++;
    });

    // Sinkronkan angka badge notifikasi di sidebar kiri
    const notifBtn = document.getElementById("v2-t-notif");
    if (notifBtn) {
      const badge = notifBtn.querySelector("span[id*=notif], span.bg-rose-500, span.bg-red-500");
      if (badge) {
        badge.innerText = String(unreadCount);
        badge.classList.toggle("hidden", unreadCount === 0);
      }
    }

    if (menu.classList.contains("hidden")) {
      menu.dataset.lastReqSig = "";
      return;
    }
    const curSig = myList.map(t => (t.ticket_id || t.id) + ":" + (t.pic || "") + ":" + (t.progress || "")).join("|");
    if (menu.dataset.lastReqSig === curSig && menu.children.length > 0) return;
    menu.dataset.lastReqSig = curSig;

    // Tandai semua sebagai sudah dilihat setelah panel dibuka
    const nextSeen = {};
    myList.forEach(t => {
      const tid = String(t.ticket_id || t.id || "").trim();
      if (tid) nextSeen[tid] = String(t.pic || "") + "|" + String(t.progress || "");
    });
    try { localStorage.setItem(seenKey, JSON.stringify(nextSeen)); } catch (e) {}

    menu.innerHTML = "";
    const header = document.createElement("div");
    header.className = "p-4 border-b border-white/10 flex items-center justify-between";
    const hTitle = document.createElement("span");
    hTitle.className = "text-xs font-extrabold text-white";
    hTitle.innerText = "Update Progres Tiket";
    const hCount = document.createElement("span");
    hCount.className = "text-[11px] font-bold text-amber-400";
    hCount.innerText = myList.length + " tiket";
    header.append(hTitle, hCount);
    menu.appendChild(header);

    const listWrap = document.createElement("div");
    listWrap.className = "max-h-96 overflow-y-auto divide-y divide-white/[0.08]";

    if (myList.length === 0) {
      const empty = document.createElement("div");
      empty.className = "p-8 text-center text-xs text-slate-400";
      empty.innerText = "Belum ada update progres tiket untuk akun Anda.";
      listWrap.appendChild(empty);
      menu.appendChild(listWrap);
      return;
    }

    myList.slice(0, 20).forEach(t => {
      const tid = String(t.ticket_id || t.id || "-").trim();
      const sig = String(t.pic || "") + "|" + String(t.progress || "");
      const isUnread = seenMap[tid] !== sig;
      const st = describeTicketStatus(t);

      const item = document.createElement("div");
      item.className = "p-4 hover:bg-white/[0.05] transition cursor-pointer space-y-1.5 " + (isUnread ? "bg-amber-500/[0.06]" : "");
      item.setAttribute("data-v2-req-tid", tid);
      item.onclick = () => {
        menu.classList.add("hidden");
        if (typeof openBriefModal === "function") openBriefModal(tid);
      };

      const top = document.createElement("div");
      top.className = "flex items-center justify-between gap-2";
      const idWrap = document.createElement("div");
      idWrap.className = "flex items-center gap-1.5";
      const idSpan = document.createElement("span");
      idSpan.className = "font-mono text-xs font-extrabold text-amber-400";
      idSpan.innerText = tid;
      idWrap.appendChild(idSpan);
      if (isUnread) {
        const newDot = document.createElement("span");
        newDot.className = "px-1.5 py-0.5 rounded text-[9px] font-extrabold bg-amber-500 text-zinc-950";
        newDot.innerText = "BARU";
        idWrap.appendChild(newDot);
      }

      const stBadge = document.createElement("span");
      stBadge.className = "px-2 py-0.5 rounded-md text-[10px] font-bold border " + st.cls;
      stBadge.innerText = st.label;
      top.append(idWrap, stBadge);

      const sub = document.createElement("div");
      sub.className = "text-xs font-bold text-white";
      sub.innerText = (t.divisi || "-") + " • " + (t.jenis_konten || "-");

      const bot = document.createElement("div");
      bot.className = "flex items-center justify-between text-[11px] text-slate-400 pt-0.5";
      const detSpan = document.createElement("span");
      detSpan.innerText = st.detail;
      const linkHint = document.createElement("span");
      linkHint.className = "text-amber-400 font-semibold";
      linkHint.innerText = "Klik detail ↗";
      bot.append(detSpan, linkHint);

      item.append(top, sub, bot);
      listWrap.appendChild(item);
    });

    menu.appendChild(listWrap);
  }

  setInterval(renderRequesterNotifPanel, 350);
})();

(function enableOptimisticCancelTicket() {
  if (window.__optCancelBound) return;
  window.__optCancelBound = true;

  function applyLocalCancel(tid) {
    if (!tid || !Array.isArray(allTickets)) return;
    const tObj = allTickets.find(x => String(x.ticket_id || x.id) === String(tid));
    if (tObj && !/cancel/i.test(String(tObj.progress || ""))) {
      tObj.progress = "Canceled";
      if (typeof renderTickets === "function") renderTickets();
      if (typeof renderV2TeamDesks === "function") renderV2TeamDesks();
      if (typeof renderV2MyRequestsDashboard === "function") renderV2MyRequestsDashboard();
      if (typeof updateFilterCounts === "function") updateFilterCounts();
    }
  }

  // Tangkap klik tombol konfirmasi Cancel pada modal pembatalan atau kartu tiket
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const txt = (btn.innerText || "").trim();
    const onclickAttr = btn.getAttribute("onclick") || "";

    // Jika tombol adalah konfirmasi cancel tiket (mengandung ID BB-xxxxx atau berada di dalam modal cancel)
    const idMatch = (onclickAttr + " " + (btn.closest(".fixed")?.innerText || "")).match(/BB-\d+/i);
    if (idMatch && /ya,\s*cancel|konfirmasi cancel|batalkan tiket|cancel tiket/i.test(txt)) {
      applyLocalCancel(idMatch[0].toUpperCase());
    }
  }, true);

  // Tangkap juga jika konfirmasi cancel dikirim lewat form submit di modal cancel
  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (!form) return;
    const modalText = form.closest(".fixed")?.innerText || form.innerText || "";
    const idMatch = modalText.match(/BB-\d+/i);
    if (idMatch && /cancel|batalkan/i.test(modalText)) {
      applyLocalCancel(idMatch[0].toUpperCase());
    }
  }, true);
})();


(function hookV2LiveChatActivation() {
  if (window.__v2LiveChatHooked) return;
  window.__v2LiveChatHooked = true;

  function bootChatNow() {
    const drawer = document.getElementById("chat-drawer");
    if (!drawer) return;
    drawer.classList.remove("-translate-x-full", "hidden");
    if (typeof renderChatMessages === "function" && Array.isArray(chatMessages) && chatMessages.length > 0) {
      renderChatMessages();
    }
    if (typeof fetchChatMessages === "function") {
      fetchChatMessages();
    }
    if (typeof chatSyncInterval !== "undefined" && !chatSyncInterval && typeof fetchChatMessages === "function") {
      chatSyncInterval = setInterval(fetchChatMessages, 6000);
    }
  }

  // Jalankan setiap kali tombol Live Chat di sidebar atau tombol "Tanya Tim" diklik
  document.addEventListener("click", (e) => {
    const chatBtn = e.target.closest("#v2-t-chat");
    const tanyaBtn = e.target.closest("#ai-guide-bubble button");
    if (chatBtn || (tanyaBtn && /tanya tim/i.test(tanyaBtn.innerText || ""))) {
      setTimeout(bootChatNow, 40);
    }
  }, true);

  // Jika drawer sudah terbuka, pastikan "-translate-x-full" tidak menghalangi fetchChatMessages()
  setInterval(() => {
    const drawer = document.getElementById("chat-drawer");
    if (drawer && drawer.style.display !== "none" && !drawer.classList.contains("hidden") && drawer.offsetParent !== null) {
      if (drawer.classList.contains("-translate-x-full")) {
        bootChatNow();
      }
    }
  }, 500);
})();


(function autoPullLatestTicketAfterSubmit() {
  if (window.__v2AutoPullSubmitBound) return;
  window.__v2AutoPullSubmitBound = true;

  async function pullAndUpdateLatestId() {
    if (typeof SCRIPT_URL === "undefined") return;
    try {
      const res = await fetch(SCRIPT_URL + "?t=" + Date.now());
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0 && data[0].ticket_id !== undefined) {
        allTickets = data;
        if (typeof renderTickets === "function") renderTickets();
        if (typeof renderV2MyRequestsDashboard === "function") renderV2MyRequestsDashboard();

        const minExpected = window.__v2MaxTicketBeforeSubmit || 0;
        const sorted = [...allTickets].sort((a, b) => {
          const na = parseInt(String(a.ticket_id || "0").replace(/\D/g, ""), 10) || 0;
          const nb = parseInt(String(b.ticket_id || "0").replace(/\D/g, ""), 10) || 0;
          return nb - na;
        });
        const newest = sorted[0];
        const newestNum = newest ? (parseInt(String(newest.ticket_id || "0").replace(/\D/g, ""), 10) || 0) : 0;

        if (newest && newestNum > minExpected) {
          const exactId = String(newest.ticket_id).trim();
          window.__v2LatestConfirmedTicketId = exactId;
          const valEl = document.getElementById("v2-inline-tid-val");
          if (valEl) valEl.innerText = exactId;
          try {
            const key = getV2ScopedStorageKey("dh_my_tickets");
            const saved = JSON.parse(localStorage.getItem(key) || "[]");
            if (!saved.includes(exactId)) {
              saved.push(exactId);
              localStorage.setItem(key, JSON.stringify(saved));
            }
          } catch (e) {}
        }
      }
    } catch (e) {}
  }

  document.addEventListener("submit", (e) => {
    if (e.target && e.target.id === "request-form") {
      setTimeout(pullAndUpdateLatestId, 900);
      setTimeout(pullAndUpdateLatestId, 2200);
    }
  }, true);
})();


(function addOptimisticRequesterCard() {
  if (window.__v2OptReqCardBound) return;
  window.__v2OptReqCardBound = true;

  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (!form || form.id !== "request-form") return;
    if (!Array.isArray(allTickets)) return;

    const u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    const divVal = form.querySelector('select[id*="divisi"], select[name*="divisi"]')?.value || (u && u.divisi) || "-";
    const jenisVal = Array.from(form.querySelectorAll("select")).find(s => !/divisi|prio|urg/i.test(s.id || s.name || ""))?.value || "Request Baru";
    const dlVal = form.querySelector('input[type="date"]')?.value || "-";
    const emailVal = form.querySelector('input[type="email"], input[placeholder*="gmail"], input[placeholder*="email"]')?.value || "";
    const briefVal = (form.querySelector("textarea")?.value || "Sedang menyinkronkan brief...").replace(/\[Req:[^\]]+\]/gi, "").trim();

    const tempTicket = {
      ticket_id: "MENYINKRONKAN...",
      divisi: divVal,
      jenis_konten: jenisVal,
      deadline: dlVal,
      email: emailVal,
      brief: briefVal,
      pic: "",
      progress: "Belum Dikerjakan",
      __isTempOptimistic: true
    };

    allTickets.push(tempTicket);
    if (typeof renderV2MyRequestsDashboard === "function") renderV2MyRequestsDashboard();
  }, true);
})();


(function startLiveRequesterBackgroundSync() {
  if (window.__v2ReqLiveSyncStarted) return;
  window.__v2ReqLiveSyncStarted = true;

  let lastDataFingerprint = "";

  setInterval(async () => {
    if (document.hidden || window.__v2BoardMode !== "my_requests") return;
    if (typeof SCRIPT_URL === "undefined") return;
    try {
      const res = await fetch(SCRIPT_URL + "?t=" + Date.now());
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0 && data[0].ticket_id !== undefined) {
        const fp = data.slice(-15).map(x => x.ticket_id + ":" + x.pic + ":" + x.progress).join("|") + "#" + data.length;
        if (fp !== lastDataFingerprint) {
          lastDataFingerprint = fp;
          allTickets = data;
          if (typeof renderTickets === "function") renderTickets();
          if (typeof renderV2MyRequestsDashboard === "function") renderV2MyRequestsDashboard();
        }
      }
    } catch (e) {}
  }, 8000);
})();


(function setupMonthlyHighUrgencyQuota() {
  if (window.__v2HighQuotaInstalled) return;
  window.__v2HighQuotaInstalled = true;

  const MAX_HIGH_PER_MONTH = 5;

  function parseTicketMonthYear(t) {
    let raw = String(t.timestamp || t.tanggal || t.tgl_request || t.waktu || t.created_at || t.date || "").trim();
    if (!raw && t.deadline) {
      raw = (typeof formatCleanDate === "function") ? String(formatCleanDate(t.deadline)).trim() : String(t.deadline).trim();
    }
    if (!raw) return null;

    // 1. Format ISO YYYY-MM-DD
    const ymd = raw.match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/);
    if (ymd) {
      return { year: parseInt(ymd[1], 10), month: parseInt(ymd[2], 10) };
    }

    // 2. Format DD/MM/YYYY atau DD-MM-YYYY
    const dmy = raw.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})/);
    if (dmy) {
      return { month: parseInt(dmy[2], 10), year: parseInt(dmy[3], 10) };
    }

    // 3. Format nama bulan Indonesia/Inggris (misal "23 Des 2026" atau "23 Dec 2026")
    const monthsMap = {
      jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6,
      jul: 7, agu: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12
    };
    const txtMatch = raw.match(/(\d{1,2})\s+([a-zA-Z]{3,})\s+(\d{4})/);
    if (txtMatch) {
      const mKey = txtMatch[2].slice(0, 3).toLowerCase();
      if (monthsMap[mKey]) {
        return { month: monthsMap[mKey], year: parseInt(txtMatch[3], 10) };
      }
    }

    const dObj = new Date(raw);
    if (!isNaN(dObj.getTime())) {
      return { month: dObj.getMonth() + 1, year: dObj.getFullYear() };
    }
    return null;
  }

  window.getDivisionHighTokenStatus = function(divName) {
    const cleanDiv = String(divName || "").trim().toLowerCase();
    const now = new Date();
    const curMonth = now.getMonth() + 1;
    const curYear = now.getFullYear();

    if (!cleanDiv || !Array.isArray(allTickets)) {
      return { used: 0, remaining: MAX_HIGH_PER_MONTH, max: MAX_HIGH_PER_MONTH };
    }

    const matchedTickets = allTickets.filter(t => {
      if (t.__isTempOptimistic) return false;
      const numId = parseInt(String(t.ticket_id || t.id || "0").replace(/\D/g, ""), 10) || 0;
      if (numId > 0 && numId < 8046) return false;

      const tDiv = String(t.divisi || "").trim().toLowerCase();
      if (tDiv !== cleanDiv) return false;
      const urg = String(t.urgency || "").trim().toUpperCase();
      if (urg !== "HIGH") return false;
      const prog = String(t.progress || "").trim().toLowerCase();
      if (prog.includes("cancel") || prog.includes("batal")) return false;

      const my = parseTicketMonthYear(t);
      return my && my.month === curMonth && my.year === curYear;
    });

    const used = matchedTickets.length;
    const usedIds = matchedTickets.map(x => x.ticket_id || x.id).filter(Boolean);
    const remaining = Math.max(0, MAX_HIGH_PER_MONTH - used);
    return { used, remaining, max: MAX_HIGH_PER_MONTH, usedIds };
  };

  function enforceQuotaOnForm() {
    const form = document.getElementById("request-form");
    if (!form) return;

    const divSel = form.querySelector('select[id*="divisi"], select[name*="divisi"]') || Array.from(form.querySelectorAll("select"))[0];
    const selectedDiv = divSel ? String(divSel.value || "").trim() : "";

    const u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    const isAdmin = u && String(u.role || "").trim().toUpperCase() === "ADMIN";

    // Cari atau buat lencana indikator Token High di dalam form
    let badgeEl = document.getElementById("v2-high-token-badge");
    if (!badgeEl && divSel && divSel.parentElement) {
      badgeEl = document.createElement("div");
      badgeEl.id = "v2-high-token-badge";
      badgeEl.className = "mt-2 px-3 py-2 rounded-xl text-[11px] font-semibold flex items-center justify-between gap-2 transition";
      divSel.parentElement.appendChild(badgeEl);
    }

    if (!selectedDiv) {
      if (badgeEl) badgeEl.classList.add("hidden");
      return;
    }

    const st = window.getDivisionHighTokenStatus(selectedDiv);
    if (badgeEl) {
      badgeEl.classList.remove("hidden");
      if (st.remaining > 0) {
        badgeEl.className = "mt-2.5 p-3 rounded-xl text-xs bg-amber-500/10 border border-amber-500/25 text-amber-200 space-y-1";
        badgeEl.innerHTML =
          '<div class="flex items-center justify-between gap-2"><span class="font-bold text-slate-200">Kuota High Priority</span><span class="font-mono font-bold text-amber-400">' + st.remaining + ' / ' + st.max + ' tersisa</span></div>' +
          '<div class="text-[11px] text-slate-400">Reset otomatis setiap tanggal 1.</div>';
      } else {
        badgeEl.className = "mt-2.5 p-3 rounded-xl text-xs bg-rose-500/10 border border-rose-500/30 text-rose-200 space-y-1";
        badgeEl.innerHTML =
          '<div class="flex items-center justify-between gap-2"><span class="font-bold text-rose-300">Kuota High Priority Habis</span><span class="font-mono font-bold text-rose-400">0 / ' + st.max + ' tersisa</span></div>' +
          '<div class="text-[11px] text-slate-400">Minimal deadline H+4 (Medium) hingga reset tanggal 1.</div>';
      }
    }

    // Jika token habis & bukan Admin, paksa prioritas High turun ke Medium
    const urgInp = form.querySelector('select[id*="urg"], select[name*="urg"], input[id*="urg"], input[name*="urg"]') ||
      Array.from(form.querySelectorAll("select")).find(s => Array.from(s.options).some(o => /^high$/i.test(o.value)));

    if (urgInp && urgInp.tagName === "SELECT") {
      const highOpt = Array.from(urgInp.options).find(o => /^high$/i.test(o.value));
      if (highOpt) {
        const shouldLock = st.remaining <= 0 && !isAdmin;
        highOpt.disabled = shouldLock;
        highOpt.text = shouldLock ? "High (Kuota Bulan Ini Habis)" : "High";
      }
      if (st.remaining <= 0 && !isAdmin && /^high$/i.test(String(urgInp.value))) {
        urgInp.value = "Medium";
      }
    }
  }

  setInterval(enforceQuotaOnForm, 400);

  // Validasi terakhir tepat saat form disubmit agar mustahil lolos sebagai High jika kuota 0/5
  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (!form || form.id !== "request-form") return;
    const u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    const isAdmin = u && String(u.role || "").trim().toUpperCase() === "ADMIN";
    if (isAdmin) return;

    const divSel = form.querySelector('select[id*="divisi"], select[name*="divisi"]') || Array.from(form.querySelectorAll("select"))[0];
    const selectedDiv = divSel ? String(divSel.value || "").trim() : "";
    if (!selectedDiv) return;

    const st = window.getDivisionHighTokenStatus(selectedDiv);
    if (st.remaining <= 0) {
      const urgInp = form.querySelector('input[id*="urg"], select[id*="urg"], input[name*="urg"], select[name*="urg"]');
      if (urgInp && String(urgInp.value).toUpperCase() === "HIGH") {
        urgInp.value = "Medium";
      }
      if (typeof showToast === "function") {
        showToast("Kuota Urgency HIGH divisi " + selectedDiv + " bulan ini sudah habis (0/5). Prioritas otomatis disesuaikan ke Medium.", "info");
      }
    }
  }, true);
})();


(function guardUrgencyDropdownSetter() {
  if (window.__v2UrgSetterGuarded) return;
  window.__v2UrgSetterGuarded = true;

  function attachGuard() {
    const form = document.getElementById("request-form");
    if (!form) return;
    const urgSel = Array.from(form.querySelectorAll("select")).find(s =>
      Array.from(s.options).some(o => /^high$/i.test(o.value))
    );
    if (!urgSel || urgSel.__setterPatched) return;
    urgSel.__setterPatched = true;

    const protoDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value");
    if (!protoDesc || !protoDesc.set) return;

    Object.defineProperty(urgSel, "value", {
      get() {
        return protoDesc.get.call(this);
      },
      set(val) {
        if (/^high$/i.test(String(val || "").trim())) {
          const divSel = form.querySelector('select[id*="divisi"], select[name*="divisi"]') || Array.from(form.querySelectorAll("select"))[0];
          const divVal = divSel ? String(divSel.value || "").trim() : "";
          const uObj = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
          const isAdm = uObj && String(uObj.role || "").toUpperCase() === "ADMIN";
          const qSt = (typeof window.getDivisionHighTokenStatus === "function" && divVal)
            ? window.getDivisionHighTokenStatus(divVal)
            : { remaining: 5 };
          if (!isAdm && qSt.remaining <= 0) {
            val = "Medium";
          }
        }
        return protoDesc.set.call(this, val);
      }
    });
  }

  attachGuard();
  setInterval(attachGuard, 300);
})();


(function syncFormAutoPriorityWithQuota() {
  if (window.__v2SyncFormPrioDone) return;
  window.__v2SyncFormPrioDone = true;

  function recalcFormUrgencyNow() {
    const form = document.getElementById("request-form");
    if (!form) return;

    const dateInp = form.querySelector('input[type="date"]');
    const divSel = form.querySelector('select[id*="divisi"], select[name*="divisi"]') || Array.from(form.querySelectorAll("select"))[0];
    const urgSel = Array.from(form.querySelectorAll("select")).find(s =>
      Array.from(s.options).some(o => /^high$/i.test(o.value))
    );
    if (!dateInp || !dateInp.value || !urgSel) return;

    const parts = String(dateInp.value).split("-");
    if (parts.length !== 3) return;
    const targetDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((targetDate - today) / (1000 * 60 * 60 * 24));

    let desired = "Low";
    if (diffDays <= 3) desired = "High";
    else if (diffDays <= 5) desired = "Medium";

    if (desired === "High") {
      const divVal = divSel ? String(divSel.value || "").trim() : "";
      const uObj = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
      const isAdm = uObj && String(uObj.role || "").toUpperCase() === "ADMIN";
      const qSt = (typeof window.getDivisionHighTokenStatus === "function" && divVal)
        ? window.getDivisionHighTokenStatus(divVal)
        : { remaining: 5 };
      if (!isAdm && qSt.remaining <= 0) {
        desired = "Medium";
      }
    }

    if (urgSel.value !== desired) {
      urgSel.value = desired;
    }
  }

  document.addEventListener("change", (e) => {
    if (e.target && e.target.closest("#request-form")) {
      recalcFormUrgencyNow();
    }
  }, true);

  document.addEventListener("input", (e) => {
    if (e.target && e.target.closest("#request-form")) {
      recalcFormUrgencyNow();
    }
  }, true);
})();


(function enforceMinimumMediumDeadlineDate() {
  if (window.__v2MinH4DateGuarded) return;
  window.__v2MinH4DateGuarded = true;

  function formatYMD(d) {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return yyyy + "-" + mm + "-" + dd;
  }

  function syncDateMinLimit() {
    const form = document.getElementById("request-form");
    if (!form) return;

    const dateInp = form.querySelector('input[type="date"]');
    const divSel = form.querySelector('select[id*="divisi"], select[name*="divisi"]') || Array.from(form.querySelectorAll("select"))[0];
    if (!dateInp || !divSel) return;

    const divVal = String(divSel.value || "").trim();
    const uObj = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    const isAdm = uObj && String(uObj.role || "").toUpperCase() === "ADMIN";
    const qSt = (typeof window.getDivisionHighTokenStatus === "function" && divVal)
      ? window.getDivisionHighTokenStatus(divVal)
      : { remaining: 5 };

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const minH4Date = new Date(today);
    minH4Date.setDate(today.getDate() + 4);
    const minH4Str = formatYMD(minH4Date);
    const todayStr = formatYMD(today);

    if (!isAdm && divVal && qSt.remaining <= 0) {
      // Kunci kalender minimal H+4
      if (dateInp.min !== minH4Str) {
        dateInp.min = minH4Str;
      }
      // Jika tanggal yang sedang terisi lebih cepat dari H+4, geser otomatis ke H+4
      if (dateInp.value && dateInp.value < minH4Str) {
        dateInp.value = minH4Str;
        dateInp.dispatchEvent(new Event("change", { bubbles: true }));
        if (typeof showToast === "function") {
          showToast("Kuota High Priority divisi " + divVal + " habis (0/5). Tanggal dibutuhkan disesuaikan ke minimal H+4 (Medium).", "info");
        }
      }
    } else {
      // Kembalikan batas normal kalender ke hari ini (H+0)
      if (dateInp.min !== todayStr) {
        dateInp.min = todayStr;
      }
    }
  }

  setInterval(syncDateMinLimit, 350);

  // Validasi terakhir tepat saat form disubmit agar tanggal < H+4 tidak bisa lolos saat kuota habis
  document.addEventListener("submit", (e) => {
    const form = e.target;
    if (!form || form.id !== "request-form") return;
    const dateInp = form.querySelector('input[type="date"]');
    const divSel = form.querySelector('select[id*="divisi"], select[name*="divisi"]') || Array.from(form.querySelectorAll("select"))[0];
    if (!dateInp || !divSel) return;

    const divVal = String(divSel.value || "").trim();
    const uObj = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    const isAdm = uObj && String(uObj.role || "").toUpperCase() === "ADMIN";
    const qSt = (typeof window.getDivisionHighTokenStatus === "function" && divVal)
      ? window.getDivisionHighTokenStatus(divVal)
      : { remaining: 5 };

    if (!isAdm && divVal && qSt.remaining <= 0) {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const minH4Date = new Date(today);
      minH4Date.setDate(today.getDate() + 4);
      const minH4Str = formatYMD(minH4Date);

      if (!dateInp.value || dateInp.value < minH4Str) {
        e.preventDefault();
        e.stopImmediatePropagation();
        dateInp.value = minH4Str;
        dateInp.dispatchEvent(new Event("change", { bubbles: true }));
        if (typeof showToast === "function") {
          showToast("Kuota High Priority habis (0/5). Minimal tanggal dibutuhkan adalah " + minH4Str + " (H+4).", "error");
        }
      }
    }
  }, true);
})();


(function watchRoleSessionTransitions() {
  if (window.__v2RoleTransitionWatched) return;
  window.__v2RoleTransitionWatched = true;

  let lastLoggedRole = "";
  let lastLoggedUser = "";

  setInterval(() => {
    let u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    if (!u) {
      try {
        const raw = localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user");
        if (raw) u = JSON.parse(raw);
      } catch (e) {}
    }

    const curRole = u ? String(u.role || "").trim().toUpperCase() : "";
    const curUser = u ? String(u.username || "").trim().toLowerCase() : "";

    // Jika role atau user berubah (misal Logout -> Login akun Admin/Designer)
    if (curRole !== "" && (curRole !== lastLoggedRole || curUser !== lastLoggedUser)) {
      lastLoggedRole = curRole;
      lastLoggedUser = curUser;

      const isReq = curRole === "REQUESTER";
      document.body.classList.toggle("v2-role-requester", isReq);

      if (!isReq && curRole !== "") {
        // Kembalikan mode ke Meja Tim (desks) & tampilkan kembali menu Admin/Designer
        window.__v2BoardMode = "desks";
        if (typeof window.switchV2BoardMode === "function") {
          window.switchV2BoardMode("desks");
        }
        const repBtn = document.getElementById("v2-t-report");
        if (repBtn) repBtn.style.display = "";
        const desksBtn = document.getElementById("v2-mode-desks-btn");
        if (desksBtn) desksBtn.style.display = "";
        document.querySelectorAll("#v2-sidebar button, #v2-sidebar a").forEach(el => {
          if (/broadcast/i.test(el.innerText || "")) {
            el.style.display = "";
          }
        });
      } else if (isReq) {
        window.__v2BoardMode = "my_requests";
        window.__v2MyReqScope = "MINE";
        if (typeof window.switchV2BoardMode === "function") {
          window.switchV2BoardMode("my_requests");
        }
      }

      // Tarik ulang data tiket dari server sesuai role baru (Admin dapat semua, Requester dapat divisinya)
      if (curRole !== "" && typeof SCRIPT_URL !== "undefined") {
        fetch(SCRIPT_URL + "?t=" + Date.now())
          .then(r => r.json())
          .then(data => {
            if (Array.isArray(data) && (data.length === 0 || data[0].ticket_id !== undefined)) {
              allTickets = data;
              if (typeof renderTickets === "function") renderTickets();
              if (typeof renderV2TeamDesks === "function") renderV2TeamDesks();
              if (typeof renderV2MyRequestsDashboard === "function") renderV2MyRequestsDashboard();
              if (typeof updateFilterCounts === "function") updateFilterCounts();
            }
          }).catch(() => {});
      }
    }
  }, 250);
})();


(function guardAdminSessionOverwrite() {
  if (window.__v2AdminSessionGuarded) return;
  window.__v2AdminSessionGuarded = true;

  const origSetItem = localStorage.setItem.bind(localStorage);
  localStorage.setItem = function(key, val) {
    if (key === "designhub_user") {
      try {
        const prev = JSON.parse(localStorage.getItem("designhub_user") || "null");
        const next = JSON.parse(val || "null");
        // Jika user sedang login sebagai ADMIN dan ada form registrasi yang mencoba menimpa tanpa logout, cegah penimpaan role
        const loginScr = document.getElementById("login-screen");
        const isLoginHidden = loginScr && loginScr.classList.contains("hidden");
        if (prev && String(prev.role || "").toUpperCase() === "ADMIN" && isLoginHidden && next && String(next.role || "").toUpperCase() === "REQUESTER") {
          return;
        }
      } catch (e) {}
    }
    return origSetItem(key, val);
  };
})();


(function enforceAdminOnlyBroadcast() {
  if (window.__v2AdminBroadcastGuarded) return;
  window.__v2AdminBroadcastGuarded = true;

  setInterval(() => {
    let u = (typeof currentUser !== "undefined" && currentUser) ? currentUser : null;
    if (!u) {
      try {
        const raw = localStorage.getItem("designhub_user") || sessionStorage.getItem("designhub_user");
        if (raw) u = JSON.parse(raw);
      } catch (e) {}
    }
    const isAdmin = u && String(u.role || "").trim().toUpperCase() === "ADMIN";
    document.body.classList.toggle("v2-role-admin", isAdmin);

    document.querySelectorAll("#v2-sidebar button, #v2-sidebar a").forEach(el => {
      if (/broadcast/i.test(el.innerText || "")) {
        el.style.setProperty("display", isAdmin ? "" : "none", "important");
      }
    });
  }, 250);
})();


(function killLegacyV1GuideModal() {
  return;
  window.__v2LegacyGuideKilled = true;

  // Tandai kunci panduan lama v1 sebagai sudah selesai agar tidak pernah dipicu lagi
  try {
    localStorage.setItem("designhub_guide_seen", "1");
    localStorage.setItem("dh_guide_shown", "1");
    localStorage.setItem("guide_completed", "1");
  } catch (e) {}

  setInterval(() => {
    document.querySelectorAll('[id*="guide-modal"], [id*="onboarding"]').forEach(el => {
      if (el.id !== "v2-bot-tour-overlay" && !el.classList.contains("hidden")) {
        el.classList.add("hidden");
        el.style.display = "none";
      }
    });
  }, 200);
})();



(function instantFetchAfterLogin(){if(window.__v2InstantLoginFetch)return;window.__v2InstantLoginFetch=true;let lastU="";setInterval(()=>{let u=null;try{u=JSON.parse(localStorage.getItem("designhub_user")||sessionStorage.getItem("designhub_user")||"null");}catch(e){}const uname=u&&u.username?String(u.username).trim().toLowerCase():"";if(uname&&uname!==lastU){lastU=uname;const g=document.getElementById("v2-desks-grid")||document.getElementById("ticket-grid");if(g&&(!Array.isArray(allTickets)||allTickets.length===0)){g.innerHTML="<div class=\"col-span-full py-16 text-center text-xs font-semibold text-amber-400/80 animate-pulse\">Memuat antrean Meja Tim dari server...</div>";}const ep="https://google.comAKfycbxIliMNUAkW63E-Bb1jdCFm4sbjGivcrzgiacr_5Iz8szgR4kxtsqJM-8_qcP4W49BI/exec";if(ep){fetch(ep+"?t="+Date.now()).then(r=>r.json()).then(d=>{if(Array.isArray(d)&&(d.length===0||d[0].ticket_id!==undefined)){allTickets=d;if(typeof renderTickets==="function")renderTickets();if(typeof renderV2TeamDesks==="function")renderV2TeamDesks();if(typeof updateFilterCounts==="function")updateFilterCounts();}}).catch(()=>{});}}},100);})();
(function enableInstantTicketCache(){if(window.__v2TicketCacheOn)return;window.__v2TicketCacheOn=true;function getCK(){try{const u=JSON.parse(localStorage.getItem("designhub_user")||sessionStorage.getItem("designhub_user")||"null");return u&&u.username?"dh_tcache_"+String(u.username).toLowerCase():"";}catch(e){return "";}}function restoreNow(){const k=getCK();if(!k)return;Object.keys(localStorage).forEach(x=>{if(x.startsWith("dh_tcache_")&&x!==k)localStorage.removeItem(x);});try{const c=JSON.parse(localStorage.getItem(k)||"null");if(Array.isArray(c)&&c.length>0&&(!Array.isArray(allTickets)||allTickets.length===0)){allTickets=c;if(typeof renderTickets==="function")renderTickets();if(typeof renderV2TeamDesks==="function")renderV2TeamDesks();if(typeof renderV2MyRequestsDashboard==="function")renderV2MyRequestsDashboard();if(typeof updateFilterCounts==="function")updateFilterCounts();}}catch(e){}}restoreNow();setInterval(()=>{const k=getCK();if(!k)return;if(Array.isArray(allTickets)&&allTickets.length>0){try{const compact=allTickets.filter(t=>!/done|selesai|cancel|batal/i.test(String(t.progress||""))).concat(allTickets.filter(t=>/done|selesai|cancel|batal/i.test(String(t.progress||""))).slice(-250));localStorage.setItem(k,JSON.stringify(compact));}catch(e){}}else{restoreNow();}},400);})();
setInterval(()=>{if(document.body.classList.contains("v2-role-requester")){document.querySelectorAll("button").forEach(b=>{if(b.innerText&&b.innerText.trim()==="Semua Tiket")b.style.setProperty("display","none","important");});document.querySelectorAll("#v2-myreq-topbar button").forEach(b=>{if(/semua tiket/i.test(b.innerText||""))b.style.display="none";});}},300);
(function patchRequesterTourGlow(){if(window.__v2ReqGlowPatched)return;window.__v2ReqGlowPatched=true;const origStep=window.renderV2BotTourStep;if(typeof origStep==="function"){window.renderV2BotTourStep=function(){origStep.apply(this,arguments);const titleEl=document.querySelector("#v2-bot-tour-overlay h3, #v2-bot-tour-card h3, #v2-bot-tour-overlay [class*=\"font-bold\"]");const tTxt=document.getElementById("v2-bot-tour-overlay")?.innerText||"";if(tTxt.includes("3. Pantau Status Request")){const card=Array.from(document.querySelectorAll("div")).find(d=>d.innerText&&d.innerText.includes("Semua Request")&&d.innerText.includes("Unassigned")&&d.children.length>=4&&d.children.length<=6);if(card)card.classList.add("v2-tour-highlight");}else if(tTxt.includes("4. Ajukan Request Desain")){const btn=Array.from(document.querySelectorAll("button")).find(b=>b.innerText&&b.innerText.includes("Buat Request Baru"));if(btn)btn.classList.add("v2-tour-highlight");}};}})();




(function syncFullGlobalInsightsPanel() {
  if (window.__v2FullGlobalInsightsOn) return;
  window.__v2FullGlobalInsightsOn = true;

  function getAppsScriptBaseUrl() {
    return window.__DH_API_ENDPOINT || window.__v2ScriptUrl || "";
  }

  window.__applyFullGlobalInsights = function applyFullGlobalInsights() {
    const d = window.__v2GlobalInsightsCache;
    if (!d) {
      try { d = JSON.parse(localStorage.getItem("dh_global_insights_cache") || "null"); window.__v2GlobalInsightsCache = d;
          try { localStorage.setItem("dh_global_insights_cache", JSON.stringify(d)); } catch (e) {} } catch (e) {}
    }
    if (!d || !Array.isArray(d.topReqDivs)) return;

    const lbEl = document.getElementById("widget-leaderboard");
    if (lbEl && Array.isArray(d.topDesigners) && d.topDesigners.length > 0) {
      const medals = ["🥇", "🥈", "🥉"];
      lbEl.innerHTML = d.topDesigners.map((x, i) => {
        const badge = i < 3 ? medals[i] : (i + 1) + ".";
        return '<div class="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">' +
          '<span class="font-bold text-slate-200">' + badge + ' ' + x[0] + '</span>' +
          '<span class="font-extrabold text-amber-400">' + x[1] + ' tiket</span></div>';
      }).join("");
    }

    const urgEl = document.getElementById("widget-urgent-divisions");
    if (urgEl && Array.isArray(d.topUrgentDivs) && d.topUrgentDivs.length > 0) {
      urgEl.innerHTML = d.topUrgentDivs.map(x =>
        '<div class="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">' +
          '<span class="font-bold text-slate-200">' + x[0] + '</span>' +
          '<span class="px-2 py-0.5 rounded-lg bg-rose-500/15 border border-rose-500/30 text-[11px] font-extrabold text-rose-400">' + x[1] + ' High</span></div>'
      ).join("");
    }

    const divEl = document.getElementById("widget-divisions");
    if (divEl && Array.isArray(d.topReqDivs) && d.topReqDivs.length > 0) {
      divEl.innerHTML = d.topReqDivs.map(x =>
        '<div class="flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">' +
          '<span class="font-bold text-slate-200">' + x[0] + '</span>' +
          '<span class="font-extrabold text-slate-300">' + x[1] + ' req</span></div>'
      ).join("");
    }

    const wlEl = document.getElementById("widget-workload");
    if (wlEl && Array.isArray(d.activeWorkload) && d.activeWorkload.length > 0) {
      const maxVal = Math.max(...d.activeWorkload.map(x => Number(x[1]) || 1), 1);
      wlEl.innerHTML = d.activeWorkload.map(x => {
        const pct = Math.min(100, Math.round(((Number(x[1]) || 0) / maxVal) * 100));
        return '<div class="space-y-1"><div class="flex justify-between text-[11px] font-bold"><span class="text-slate-200">' + x[0] + '</span><span class="text-amber-400">' + x[1] + ' aktif</span></div>' +
          '<div class="h-1.5 rounded-full bg-white/10 overflow-hidden"><div class="h-full bg-amber-500 rounded-full" style="width:' + pct + '%"></div></div></div>';
      }).join("");
    }
  }

  function loadGlobalInsights() {
    const ep = getAppsScriptBaseUrl();
    if (!ep) return;
    const uObj=JSON.parse(localStorage.getItem("designhub_user")||sessionStorage.getItem("designhub_user")||"null");const uParam=uObj&&uObj.username?"&username="+encodeURIComponent(uObj.username):"";fetch(ep+"?type=insights"+uParam)
      .then(r => r.json())
      .then(d => {
        if (d && Array.isArray(d.topReqDivs)) {
          window.__v2GlobalInsightsCache = d;
          applyFullGlobalInsights();
        }
      })
      .catch(() => {});
  }

  // Jalankan terus saat panel Insights terbuka agar tidak tertimpa render lokal divisi
  setInterval(() => {
    if (document.body.classList.contains("v2-role-requester") && window.__v2GlobalInsightsCache) {
      applyFullGlobalInsights();
    }
  }, 300);

  document.addEventListener("click", (e) => {
    const b = e.target.closest("button, a");
    if (b && (/insight|statistik/i.test(b.innerText || "") || /insight/i.test(b.getAttribute("onclick") || ""))) {
      setTimeout(applyFullGlobalInsights, 50);
      loadGlobalInsights();
    }
  }, true);

  try { applyFullGlobalInsights(); } catch (e) {}
  loadGlobalInsights();
})();


(function syncSidebarActiveWithInsightsDrawer() {
  if (window.__v2SidebarInsightsActiveOn) return;
  window.__v2SidebarInsightsActiveOn = true;

  setInterval(() => {
    const drawer = document.getElementById("insights-drawer") || Array.from(document.querySelectorAll("aside")).find(a => (a.innerText || "").includes("Design Team Insights"));
    const isInsightsOpen = drawer && !drawer.classList.contains("hidden") && drawer.offsetWidth > 50;
    const sbButtons = Array.from(document.querySelectorAll("#v2-sidebar button, #v2-sidebar a"));
    const insightBtn = sbButtons.find(b => /insight|statistik/i.test(b.innerText || "") || /insight/i.test(b.getAttribute("onclick") || ""));

    if (insightBtn) {
      if (isInsightsOpen) {
        sbButtons.forEach(b => {
          if (b !== insightBtn) b.classList.remove("v2-nav-active", "active", "bg-amber-500/20", "text-amber-400");
        });
        insightBtn.classList.add("v2-nav-active", "bg-amber-500/20", "text-amber-400");
        insightBtn.style.setProperty("background", "rgba(245, 158, 11, 0.22)", "important");
        insightBtn.style.setProperty("color", "#fbbf24", "important");
        insightBtn.style.setProperty("border", "1px solid rgba(245, 158, 11, 0.45)", "important");
      } else {
        insightBtn.classList.remove("v2-nav-active", "bg-amber-500/20", "text-amber-400");
        insightBtn.style.removeProperty("background");
        insightBtn.style.removeProperty("color");
        insightBtn.style.removeProperty("border");
      }
    }
  }, 200);
})();








(function v2InsightsAndNavFinal() {
  if (window.__v2InsightsAndNavFinal) return;
  window.__v2InsightsAndNavFinal = true;

  function detectActiveUsername() {
    if (typeof currentUser !== "undefined" && currentUser && currentUser.username) {
      return String(currentUser.username).trim();
    }
    for (const store of [localStorage, sessionStorage]) {
      for (let i = 0; i < store.length; i++) {
        const k = store.key(i);
        if (!k || k.startsWith("dh_")) continue;
        try {
          const val = JSON.parse(store.getItem(k));
          if (val && typeof val === "object" && val.username && val.role) {
            return String(val.username).trim();
          }
        } catch (e) {}
      }
    }
    return "";
  }

  function loadAllImmediate() {
    const uname = detectActiveUsername();
    if (!uname) return false;
    const ep = window.__DH_API_ENDPOINT || (typeof SCRIPT_URL !== "undefined" ? SCRIPT_URL : "");
    if (!ep) return false;

    const encU = encodeURIComponent(uname);

    // 1. Fetch daftar tiket milik user/divisi
    fetch(ep + "?t=" + Date.now() + "&username=" + encU)
      .then(r => r.json())
      .then(d => {
        if (Array.isArray(d) && d.length > 0) {
          allTickets = d;
          if (typeof renderTickets === "function") renderTickets();
          if (typeof renderV2MyRequestsDashboard === "function") renderV2MyRequestsDashboard();
          if (typeof renderV2TeamDesks === "function") renderV2TeamDesks();
          if (typeof updateFilterCounts === "function") updateFilterCounts();
        }
      })
      .catch(() => {});

    // 2. Fetch data global Design Team Insights lintas divisi
    fetch(ep + "?type=insights&username=" + encU)
      .then(r => r.json())
      .then(d => {
        if (d && Array.isArray(d.topReqDivs)) {
          window.__v2GlobalInsightsCache = d;
          try { localStorage.setItem("dh_global_insights_cache", JSON.stringify(d)); } catch (e) {}
          if (typeof window.__applyFullGlobalInsights === "function") window.__applyFullGlobalInsights();
        }
      })
      .catch(() => {});

    return true;
  }

  // Terapkan cache global insights 0ms sejak awal
  try { const c = JSON.parse(localStorage.getItem("dh_global_insights_cache") || "null"); if (c && c.topReqDivs) { window.__v2GlobalInsightsCache = c; if (typeof window.__applyFullGlobalInsights === "function") window.__applyFullGlobalInsights(); } } catch (e) {}

  // Jalankan fetch segera saat sesi user terbaca (tanpa menunggu lama)
  let loadedOnce = loadAllImmediate();
  const bootPoller = setInterval(() => {
    if (!loadedOnce) {
      loadedOnce = loadAllImmediate();
    } else {
      clearInterval(bootPoller);
    }
  }, 80);

  // Sinkronkan highlight tombol #v2-t-report (Insights) di sidebar berdasarkan posisi nyata #insights-drawer di layar
  setInterval(() => {
    const dr = document.getElementById("insights-drawer");
    let isOpen = false;
    if (dr) {
      const rect = dr.getBoundingClientRect();
      const style = getComputedStyle(dr);
      isOpen = style.display !== "none" && style.visibility !== "hidden" && rect.width > 100 && rect.right > 80 && rect.left < window.innerWidth - 80;
    }
    document.body.classList.toggle("v2-insights-open", isOpen);

    const visBtns=Array.from(document.querySelectorAll("#v2-sidebar button")).filter(el=>el.offsetParent!==null&&!el.closest("[onclick*=Profile]"));const b1=visBtns.find(b=>b.classList.contains("bg-amber-500/15")&&!String(b.getAttribute("onclick")||"").includes("toggleInsights"))||visBtns[0];const b3=visBtns.find(b=>String(b.getAttribute("onclick")||"").includes("toggleInsights"))||visBtns[visBtns.length>3?3:2];if(b1&&b3){b1.removeAttribute("style");b3.removeAttribute("style");if(!window.__v2SbObs){window.__v2SbObs=new MutationObserver(()=>{const open=document.body.classList.contains("v2-insights-open");if(open){if(b1.classList.contains("bg-amber-500/15"))b1.classList.remove("bg-amber-500/15","text-amber-400","border-amber-500/30");if(!b3.classList.contains("bg-amber-500/15"))b3.classList.add("bg-amber-500/15","text-amber-400","border-amber-500/30");}});window.__v2SbObs.observe(b1,{attributes:true,attributeFilter:["class"]});window.__v2SbObs.observe(b3,{attributes:true,attributeFilter:["class"]});}if(isOpen){if(b1.classList.contains("bg-amber-500/15"))b1.classList.remove("bg-amber-500/15","text-amber-400","border-amber-500/30");if(!b3.classList.contains("bg-amber-500/15"))b3.classList.add("bg-amber-500/15","text-amber-400","border-amber-500/30");}else{if(b3.classList.contains("bg-amber-500/15"))b3.classList.remove("bg-amber-500/15","text-amber-400","border-amber-500/30");}}
    if (isOpen && typeof window.__applyFullGlobalInsights === "function") {
      window.__applyFullGlobalInsights();
    }
  }, 100);
})();

(function fastAdminDesignerDesksBoot(){if(window.__v2FastDesksBoot)return;window.__v2FastDesksBoot=true;tryRestoreStudioCache();function tryRestoreStudioCache(){const u=(typeof currentUser!=="undefined"&&currentUser)?currentUser:null;if(!u)return;const r=String(u.role||"").trim().toUpperCase();if(r!=="ADMIN"&&r!=="DESIGNER")return;if(!Array.isArray(allTickets)||allTickets.length<5){try{const c=JSON.parse(localStorage.getItem("dh_tcache_studio_all")||"null");if(Array.isArray(c)&&c.length>=5){allTickets=c;if(typeof renderV2TeamDesks==="function")renderV2TeamDesks();if(typeof renderTickets==="function")renderTickets();if(typeof updateFilterCounts==="function")updateFilterCounts();}}catch(e){}}}setInterval(()=>{const u=(typeof currentUser!=="undefined"&&currentUser)?currentUser:null;if(u){const r=String(u.role||"").trim().toUpperCase();if((r==="ADMIN"||r==="DESIGNER")&&Array.isArray(allTickets)&&allTickets.length>=5){try{const compact=allTickets.filter(t=>!/done|selesai|cancel|batal/i.test(String(t.progress||""))).concat(allTickets.filter(t=>/done|selesai|cancel|batal/i.test(String(t.progress||""))).slice(-300));localStorage.setItem("dh_tcache_studio_all",JSON.stringify(compact));}catch(e){}}else{tryRestoreStudioCache();}}},150);})();