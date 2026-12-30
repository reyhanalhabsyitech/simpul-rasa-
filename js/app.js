const state = {
  view: "home",
  vault: window.SimpulVault.loadVault(),
  messages: [
    {
      sender: "ai",
      text: "Halo! Ini ruang refleksi singkat (target < 3 menit). Hari ini apa yang paling bikin kepalamu penuh?"
    }
  ]
};

function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("toast-show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove("toast-show"), 2600);
}

function enterDashboard() {
  const roleEl = document.getElementById("role-select");
  const idInput = document.getElementById("user-id-input");
  if (roleEl) state.vault.role = roleEl.value;
  if (idInput && idInput.value.trim()) state.vault.userId = idInput.value.trim();
  window.SimpulVault.saveVault(state.vault);

  document.getElementById("entry-screen")?.classList.add("hidden");
  document.getElementById("dashboard-shell")?.classList.remove("hidden");
  switchView("home");
  renderAll();
}

function switchView(viewName) {
  state.view = viewName;
  document.querySelectorAll("[data-view]").forEach((section) => {
    section.classList.toggle("hidden", section.dataset.view !== viewName);
  });
  document.querySelectorAll("[data-nav]").forEach((btn) => {
    const active = btn.dataset.nav === viewName;
    btn.classList.toggle("bg-violet-600", active);
    btn.classList.toggle("text-white", active);
    btn.classList.toggle("text-slate-600", !active);
  });
}

function renderMoodChart() {
  const chart = document.getElementById("mood-chart");
  if (!chart) return;
  const days = [
    { label: "Sen", val: 55, note: "Kelas pagi aman" },
    { label: "Sel", val: 62, note: "Mulai nyicil revisi" },
    { label: "Rab", val: 78, note: "Deadline mepet" },
    { label: "Kam", val: 70, note: "Tidur kurang 1 jam" },
    { label: "Jum", val: 48, note: "Refleksi singkat" },
    { label: "Sab", val: 38, note: "Istirahat cukup" },
    { label: "Min", val: 45, note: "Siap pekan baru" }
  ];
  chart.innerHTML = days
    .map(
      (d) => `
      <button type="button" onclick="showToast('${d.label}: ${d.note}')" class="flex-1 flex flex-col items-center gap-2 group">
        <div class="w-full h-28 bg-violet-50 rounded-xl flex items-end p-1.5">
          <div class="w-full rounded-lg bg-gradient-to-t from-violet-600 to-rose-400 transition-all group-hover:opacity-85" style="height:${d.val}%"></div>
        </div>
        <span class="text-xs text-slate-500">${d.label}</span>
      </button>`
    )
    .join("");
}

function renderMessages() {
  const box = document.getElementById("chat-messages");
  if (!box) return;
  box.innerHTML = state.messages
    .map(
      (m) => `
      <div class="flex ${m.sender === "user" ? "justify-end" : "justify-start"}">
        <div class="max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
          m.sender === "user"
            ? "bg-violet-600 text-white"
            : "bg-violet-50 text-slate-800 border border-violet-100"
        }">${m.text}</div>
      </div>`
    )
    .join("");
  box.scrollTop = box.scrollHeight;
}

function sendChat(presetText) {
  const input = document.getElementById("chat-input");
  const text = (presetText ?? input?.value ?? "").trim();
  if (!text) return;

  state.messages.push({ sender: "user", text });
  if (input && !presetText) input.value = "";

  const reply = window.SimpulCheckin.buildAiReply(text);
  state.messages.push({ sender: "ai", text: reply.text });

  const banner = document.getElementById("crisis-banner");
  if (banner) banner.classList.toggle("hidden", !reply.isCrisis);

  renderMessages();
}

function saveBrief() {
  const v = state.vault;
  v.pattern = document.getElementById("brief-pattern")?.value.trim() || v.pattern;
  v.goal = document.getElementById("brief-goal")?.value.trim() || v.goal;
  window.SimpulVault.appendLog(v, "Draf Intake Brief diperbarui pengguna");
  renderLogs();
  showToast("Intake Brief tersimpan (lokal)");
}

function toggleConsent() {
  const cb = document.getElementById("consent-toggle");
  state.vault.consentSession = Boolean(cb?.checked);
  window.SimpulVault.appendLog(
    state.vault,
    state.vault.consentSession ? "Izin berbagi 1 sesi diaktifkan" : "Izin berbagi dicabut"
  );
  renderLogs();
  showToast(state.vault.consentSession ? "Izin aktif untuk 1 sesi" : "Izin dicabut");
}

function bookCounselor(name, slot) {
  state.vault.booking = { name, slot };
  window.SimpulVault.appendLog(state.vault, `Jadwal ${name} (${slot}) dipilih`);
  renderAll();
  showToast(`Jadwal ${name} tersimpan`);
}

function renderLogs() {
  const list = document.getElementById("consent-logs");
  if (!list) return;
  list.innerHTML = state.vault.logs
    .map(
      (l) => `<li class="flex justify-between text-xs py-2 border-b border-slate-100">
        <span class="text-slate-700">${l.action}</span>
        <span class="text-slate-400">${l.time}</span>
      </li>`
    )
    .join("");
}

function renderAll() {
  const v = state.vault;
  document.querySelectorAll("[data-user-id]").forEach((el) => (el.textContent = v.userId));
  document.querySelectorAll("[data-user-role]").forEach((el) => (el.textContent = v.role));
  const cb = document.getElementById("consent-toggle");
  if (cb) cb.checked = v.consentSession;

  const patternEl = document.getElementById("brief-pattern");
  const goalEl = document.getElementById("brief-goal");
  if (patternEl) patternEl.value = v.pattern;
  if (goalEl) goalEl.value = v.goal;

  const bookingEl = document.getElementById("booking-summary");
  if (bookingEl) {
    bookingEl.textContent = v.booking
      ? `${v.booking.name} — ${v.booking.slot}`
      : "Belum ada jadwal dipilih";
  }

  renderMoodChart();
  renderMessages();
  renderLogs();
  window.SimpulCheckin.renderWaveBars("audio-wave");
}

document.addEventListener("DOMContentLoaded", () => {
  renderAll();
  if (window.lucide) window.lucide.createIcons();
});