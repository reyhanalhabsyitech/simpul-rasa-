const CRISIS_KEYWORDS = ["bunuh diri", "mengakhiri hidup", "sakiti diri", "putus asa", "ga kuat hidup", "tidak kuat hidup"];

function detectCrisis(text) {
  const lower = (text || "").toLowerCase();
  return CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

function buildAiReply(userText) {
  if (detectCrisis(userText)) {
    return {
      isCrisis: true,
      text: "Aku dengar kamu lagi berat banget. Kamu nggak harus ngelewatin ini sendirian—kalau butuh bantuan cepat, hubungi 112 atau Healing119.id sekarang ya."
    };
  }
  return {
    isCrisis: false,
    text: `Makasih udah cerita soal "${userText.slice(0, 80)}". Pola tegang menjelang tenggat ini bisa kita rangkum ke Intake Brief dan kamu bisa edit dulu sebelum dibagikan.`
  };
}

function renderWaveBars(containerId, count = 24) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = "";
  for (let i = 0; i < count; i++) {
    const bar = document.createElement("span");
    bar.className = "wave-bar";
    const h = 8 + Math.round(Math.abs(Math.sin(i * 0.65)) * 24);
    bar.style.height = `${h}px`;
    el.appendChild(bar);
  }
}

window.SimpulCheckin = { detectCrisis, buildAiReply, renderWaveBars };