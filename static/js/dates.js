function todayISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
const toMin = s => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
const hm = m => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

function timeSlots() {
  const out = [];
  for (let m = toMin(CONFIG.slotStart); m <= toMin(CONFIG.slotEnd); m += CONFIG.slotStepMinutes) out.push(hm(m));
  return out;
}
function fmtDay(dateISO) {
  return cap1(new Date(dateISO + "T12:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }));
}
function splitDT(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return null;
  return {
    d,
    day: d.getDate(),
    month: d.toLocaleDateString("fr-FR", { month: "short" }).replace(".", ""),
    weekday: cap1(d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })),
    time: d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
  };
}
function initials(s) {
  const parts = String(s || "?").replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] || "?") + (parts[1]?.[0] || "")).toUpperCase();
}
