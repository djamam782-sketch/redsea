/* =========================================================
   Connexion / inscription
   ========================================================= */
let authMode = "login";

function setAuthMode(mode) {
  authMode = mode;
  const isReg = mode === "register";
  $("#auth-title").textContent = isReg ? "Créer votre compte" : "Heureux de vous revoir";
  $("#auth-lede").textContent = isReg
    ? "Un compte suffit pour réserver, suivre et annuler vos tables."
    : "Connectez-vous pour confirmer votre table et retrouver vos réservations.";
  $("#auth-submit").textContent = isReg ? "Créer mon compte" : "Se connecter";
  $("#auth-form").elements.password.autocomplete = isReg ? "new-password" : "current-password";
  $$("[data-register-only]").forEach(el => el.hidden = !isReg);
  $$("[data-mode]").forEach(b => { if (b.tagName === "BUTTON") b.setAttribute("aria-selected", String(b.dataset.mode === mode)); });
  $(".tabs").dataset.mode = mode;
  $("#auth-error").innerHTML = "";
}

function authError(msg, field) {
  $("#auth-error").innerHTML = `${icon("alert")}<span>${esc(msg)}</span>`;
  const f = $("#auth-form").elements;
  ["email", "password", "name"].forEach(n => f[n].removeAttribute("aria-invalid"));
  if (field) { f[field].setAttribute("aria-invalid", "true"); f[field].focus(); }
}

async function submitAuth(e) {
  e.preventDefault();
  const f = $("#auth-form").elements;
  const email = f.email.value.trim();
  const password = f.password.value;
  const name = f.name.value.trim();
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) return authError("Saisissez une adresse email valide, par exemple nom@domaine.fr.", "email");
  if (!password) return authError("Saisissez votre mot de passe.", "password");
  if (authMode === "register" && !name) return authError("Saisissez votre nom.", "name");
  const btn = $("#auth-submit");
  $("#auth-error").innerHTML = "";
  setLoading(btn, true);
  try {
    if (authMode === "register") {
      await api("POST", ENDPOINTS.register, { body: { name, email, password }, auth: false });
    }
    let res;
    try {
      res = await api("POST", ENDPOINTS.login, { body: { email, password }, auth: false });
    } catch (e) {
      // phones often capitalise the first letter; the database emails are lower case
      if (e.status === 401 && email !== email.toLowerCase()) res = await api("POST", ENDPOINTS.login, { body: { email: email.toLowerCase(), password }, auth: false });
      else throw e;
    }
    const token = res?.access_token || res?.token;
    if (!token) throw new ApiError(0, "Réponse inattendue du serveur.");
    session.save(token, res.role, email, res.full_name || name);
    try { const me = await api("GET", "/auth/me"); session.save(token, me.role || res.role, me.email || email, me.name || name); } catch {}
    f.password.value = "";
    renderNav();
    toast(authMode === "register" ? "Compte créé, bienvenue" : "Vous êtes connecté");
    setAuthMode("login");
    if (booking.selected != null) pendingScroll = "reserver";
    location.hash = res.role === "ADMIN" ? "#/admin" : "#/reserver";
  } catch (err) {
    authError(err.status === 404 || err.status === 405
      ? `L'adresse ${apiBase()} ne répond pas comme votre API. Ouvrez le site par http://127.0.0.1:8000/app/ avec le serveur lancé.`
      : err.status === 401 || err.status === 400
      ? (authMode === "register" ? err.message : "Email ou mot de passe incorrect. Vérifiez l'email et le mot de passe (majuscules, espaces).")
      : err.message);
  } finally {
    setLoading(btn, false);
  }
}

function logout() {
  session.clear();
  renderNav();
  booking.confirmed = null;
  toast("Vous êtes déconnecté");
  if (currentView() !== "reserver") location.hash = "#/reserver";
  else renderSelection();
}


async function checkServer() {
  const el = $("#server-status");
  if (!el) return;
  el.textContent = `Connexion au serveur ${apiBase()}…`;
  const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 20000);
  try {
    const r = await fetch(apiBase() + "/", { signal: ctrl.signal });
    const j = await r.json().catch(() => null);
    el.textContent = j && j.message ? `Serveur connecté (${apiBase()})` : `${apiBase()} répond, mais ce n'est pas votre API. Ouvrez le site par http://127.0.0.1:8000/app/ avec le serveur lancé.`;
  } catch {
    el.textContent = `Impossible de joindre ${apiBase()}. Le serveur est arrêté, ou main.py n'autorise pas cette page (CORS). Ouvrez plutôt ${apiBase()}/app/`;
  } finally { clearTimeout(t); }
}
