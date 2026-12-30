const VAULT_KEY = "simpul_rasa_vault_v1";

const DEFAULT_VAULT = {
  userId: "SINTETIS-001",
  role: "Mahasiswa (18-24)",
  consentSession: true,
  period: "14 hari",
  pattern: "Tegang meningkat menjelang tenggat; tidur berkurang",
  goal: "Ingin belajar mengelola tekanan tugas akhir",
  riskNote: "Tidak ada penanda risiko otomatis; tetap perlu dinilai profesional",
  logs: [
    { time: "Hari ini, 20:15", action: "Izin berbagi Intake Brief diaktifkan (1 sesi)" }
  ],
  booking: null
};

function loadVault() {
  try {
    const raw = localStorage.getItem(VAULT_KEY);
    return raw ? { ...DEFAULT_VAULT, ...JSON.parse(raw) } : { ...DEFAULT_VAULT };
  } catch {
    return { ...DEFAULT_VAULT };
  }
}

function saveVault(state) {
  try {
    localStorage.setItem(VAULT_KEY, JSON.stringify(state));
  } catch {
    // Abaikan jika storage diblokir
  }
}

function appendLog(state, action) {
  const now = new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
  state.logs.unshift({ time: `Hari ini, ${now}`, action });
  state.logs = state.logs.slice(0, 8);
  saveVault(state);
}

window.SimpulVault = { loadVault, saveVault, appendLog };