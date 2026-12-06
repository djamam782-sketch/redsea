/* =========================================================
   Utilitaires
   ========================================================= */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pick = (o, ...keys) => { for (const k of keys) if (o && o[k] != null) return o[k]; return undefined; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const plural = (n, one, many) => `${n} ${n > 1 ? many : one}`;
const cap1 = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const tnum = t => pick(t, "number", "table_number", "id");
const isSusp = u => u.status === "SUSPENDED" || !!pick(u, "is_suspended", "suspended");
const BACKEND_FR = {
  "Email already registered": "Un compte existe déjà avec cet email.",
  "Wrong email or password": "Email ou mot de passe incorrect.",
  "Account is suspended": "Ce compte est suspendu.",
  "The date and time must be in the future": "La date et l'heure doivent être à venir.",
  "Table not found or not in service": "Cette table n'existe pas ou est hors service.",
  "This table is already booked around that time": "Cette table vient d'être réservée sur ce créneau. Choisissez-en une autre.",
  "A table with this number already exists": "Une table porte déjà ce numéro.",
  "Capacity must be at least 1": "Une table doit avoir au moins 1 couvert.",
  "You cannot change your own status": "Vous ne pouvez pas modifier votre propre compte.",
  "Admins only": "Réservé aux administrateurs.",
  "You cannot change your own role": "Vous ne pouvez pas modifier votre propre rôle.",
  "Count must be between 1 and 100": "Le nombre de tables doit être compris entre 1 et 100.",
  "User not found": "Compte introuvable.",
  "Table not found": "Élément introuvable. Il a peut-être été supprimé.",
  "Reservation not found": "Réservation introuvable.",
  "This is not your reservation": "Cette réservation n'est pas la vôtre.",
  "Invalid or expired token": "Session expirée, reconnectez-vous."
};
function frDetail(d) {
  if (typeof d !== "string") return null;
  if (BACKEND_FR[d]) return BACKEND_FR[d];
  const m = d.match(/^This table seats (\d+) people at most$/);
  return m ? `Cette table accueille ${m[1]} personnes au maximum.` : null;
}
