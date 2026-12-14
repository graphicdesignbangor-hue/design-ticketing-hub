if (!localStorage.getItem("designhub_v2_reset")) { localStorage.removeItem("designhub_tickets_cache"); localStorage.setItem("designhub_v2_reset", "true"); }
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxIliMNUAkW63E-Bb1jdCFm4sbjGivcrzgiacr_5Iz8szgR4kxtsqJM-8_qcP4W49BI/exec";
const DESIGNERS = [
  "ARYA", "ALI", "DIFA", "FAJRI", "FARREL", "YOVAN", "RIZQI", 
  "ADE", "YULIO", "ALL GD", "NANAS", "IPEH", "ORANG", 
  "REYHAN PALSU", "IFA JOGJA", "REYHAN ILLUSTRATOR", 
  "Zahra GD", "Aqshal GD", "Rahma GD"
];

let allTickets = [];
let activeFilter = "Semua";
let searchQuery = "";


let currentUser = JSON.parse(localStorage.getItem("designhub_user") || "null");

function applyRolePermissions() {
  const loginScreen = document.getElementById("login-screen");
  if (!currentUser) {
    if (loginScreen) loginScreen.classList.remove("hidden");
    return;
  }
  if (loginScreen) loginScreen.classList.add("hidden");

  document.getElementById("user-name-display").innerText = currentUser.nama;
  document.getElementById("user-role-display").innerText = currentUser.role;

  const isRequester = currentUser.role === "REQUESTER";
  // Sembunyikan Monthly Report & Insights dari Divisi Requester
  document.getElementById("tab-report").classList.toggle("hidden", isRequester);
  document.getElementById("insights-tab-btn").classList.toggle("hidden", isRequester);
  document.getElementById("insights-drawer").classList.toggle("hidden", isRequester);
}

function logoutUser() {
  localStorage.removeItem("designhub_user");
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
          localStorage.setItem("designhub_user", JSON.stringify(currentUser));
          applyRolePermissions();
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
  document.getElementById("modal-brief").innerText = t.brief || "-";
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
  const m = document.getElementById("pic-dropdown-menu");
  const l = document.getElementById("pic-selected-label");
  const uBtn = document.getElementById("unassigned-btn");
  const uCount = document.getElementById("unassigned-count");
  if (!m) return;
  m.innerHTML = "";

  const act = allTickets.filter(t => !isTicketInactive(t.progress));
  const completedList = allTickets.filter(t => ["selesai", "done"].includes((t.progress || "").toLowerCase().trim()));
  const canceledList = allTickets.filter(t => (t.progress || "").toLowerCase().trim().includes("cancel"));
  const unassignedList = act.filter(t => !t.pic || t.pic.trim() === "" || t.pic.trim() === "-");

  if (uCount) uCount.innerText = unassignedList.length;
  const cCount = document.getElementById("completed-count");
  if (cCount) cCount.innerText = completedList.length;
  const xCount = document.getElementById("canceled-count");
  if (xCount) xCount.innerText = canceledList.length;

  const isUnassignedMode = activeFilter === "UNASSIGNED";
  const isCompletedMode = activeFilter === "COMPLETED";
  const isCanceledMode = activeFilter === "CANCELED";

  if (uBtn) {
    uBtn.className = isUnassignedMode
      ? "bg-indigo-600 border border-indigo-500 text-white px-3.5 py-2 rounded-xl text-xs font-medium flex items-center justify-between gap-2 transition"
      : "bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-3.5 py-2 rounded-xl text-xs font-medium flex items-center justify-between gap-2 transition";
  }

  const cBtn = document.getElementById("completed-btn");
  if (cBtn) {
    cBtn.className = isCompletedMode
      ? "bg-emerald-600 border border-emerald-500 text-white px-3.5 py-2 rounded-xl text-xs font-medium flex items-center justify-between gap-2 transition"
      : "bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-3.5 py-2 rounded-xl text-xs font-medium flex items-center justify-between gap-2 transition";
  }

  const xBtn = document.getElementById("canceled-btn");
  if (xBtn) {
    xBtn.className = isCanceledMode
      ? "bg-rose-600 border border-rose-500 text-white px-3.5 py-2 rounded-xl text-xs font-medium flex items-center justify-between gap-2 transition"
      : "bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-3.5 py-2 rounded-xl text-xs font-medium flex items-center justify-between gap-2 transition";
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

  ((activeFilter === "COMPLETED" || activeFilter === "CANCELED") ? sortedTickets.reverse() : sortedTickets).forEach(t => {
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
    linkRow.className = "grid grid-cols-2 gap-2";
    const makeBtn = (url, ok, no) => {
      const el = document.createElement(url && url !== "-" ? "a" : "span");
      if (url && url !== "-") {
        el.href = url; el.target = "_blank";
        el.className = "text-center text-[11px] font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 py-1.5 rounded-lg transition";
        el.innerText = ok;
      } else {
        el.className = "text-center text-[11px] text-zinc-600 py-1.5 bg-zinc-950/40 rounded-lg";
        el.innerText = no;
      }
      return el;
    };
    linkRow.append(makeBtn(t.link_asset, "Asset Foto ↗", "No Asset"), makeBtn(t.referensi, "Referensi ↗", "No Ref"));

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
  renderInsights();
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
    if (JSON.stringify(fresh) !== JSON.stringify(allTickets)) { allTickets = fresh; renderFilters(); renderTickets(); }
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
    const sortedHighDivs = Object.entries(divHigh).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const rankBadges = ["1.", "2.", "3."];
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




init();
