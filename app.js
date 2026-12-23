
(function attachSecureScriptUrlInterceptor() {
  if (window.__v2SecureFetchInstalled) return;
  window.__v2SecureFetchInstalled = true;

  const CLIENT_API_KEY = "DH_BANGOR_2026_SECURE_KEY";
  const baseFetch = window.fetch;

  window.fetch = function(resource, init) {
    try {
      const urlStr = typeof resource === "string" ? resource : (resource && resource.url ? resource.url : "");
      if (urlStr && urlStr.indexOf("macros/s/") !== -1) {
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
    return baseFetch.apply(this, arguments);
  };
})();

if (window.location.search.includes("v=")) {
  window.history.replaceState({}, document.title, window.location.pathname);
}
if (!localStorage.getItem("designhub_v2_reset")) { localStorage.removeItem("designhub_tickets_cache"); localStorage.setItem("designhub_v2_reset", "true"); }
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxIliMNUAkW63E-Bb1jdCFm4sbjGivcrzgiacr_5Iz8szgR4kxtsqJM-8_qcP4W49BI/exec";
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
  const p = document.getElementById("adv-filter-panel"), a = document.getElementById("adv-filter-arrow");
  if (p && a) a.style.transform = p.classList.toggle("hidden") ? "rotate(0deg)" : "rotate(180deg)";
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
  const urgDivEl = document.getElementById("widget-urgent-divisions");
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
  const wlEl = document.getElementById("widget-workload");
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
    "#6366f1", "#ec4899", "#10b981", "#f59e0b", "#06b6d4",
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

  ctx.fillStyle = "#818cf8";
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
  ctx.fillStyle = "#818cf8"; ctx.font = "11px 'Plus Jakarta Sans', sans-serif";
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
  const hex = localStorage.getItem("designhub_accent_color") || "#4f46e5";
  const picker = document.getElementById("accent-color-picker");
  if (picker) picker.value = hex;

  let styleTag = document.getElementById("dynamic-accent-style");
  if (!styleTag) {
    styleTag = document.createElement("style");
    styleTag.id = "dynamic-accent-style";
    document.head.appendChild(styleTag);
  }

  if (hex === "#4f46e5") {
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
  const colors = ["#fbbf24", "#f43f5e", "#34d399", "#818cf8", "#38bdf8"];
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
  const colors = ["#34d399", "#fbbf24", "#38bdf8", "#f43f5e", "#a78bfa"];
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
      { label: "🧭 Panduan", action: () => { startOnboardingTour(); } }
    );
  } else {
    buttons = [
      { label: "➕ Request Desain", action: () => { const btn = Array.from(document.querySelectorAll("nav button, header button")).find(b => /request|form/i.test(b.innerText)); if (btn) btn.click(); toggleRobotBubble(false); } },
      { label: "💬 Tanya Tim", action: () => { if (typeof toggleChatDrawer === "function") toggleChatDrawer(); toggleRobotBubble(false); } },
      { label: "Template Brief", action: () => { openRobotBriefHelper(); } },
      { label: "🧭 Panduan", action: () => { startOnboardingTour(); } }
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
    setTimeout(() => startOnboardingTour(), 1400);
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
    robotEyes.forEach(eye => eye.setAttribute("fill", "#38bdf8"));
    if (headRect) { headRect.setAttribute("fill", "#18181b"); headRect.setAttribute("stroke", "#818cf8"); }
    if (bodyPath) bodyPath.setAttribute("fill", "#4f46e5");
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

init();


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
