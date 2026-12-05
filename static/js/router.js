/* =========================================================
   Navigation & session
   ========================================================= */
const VIEWS = ["reserver", "connexion", "reservations", "admin"];
let pendingScroll = null;

function renderNav() {
  const logged = !!session.token();
  const isAdmin = session.role() === "ADMIN";
  $$("[data-auth]").forEach(el => el.hidden = !logged);
  $$("[data-admin]").forEach(el => el.hidden = !isAdmin);
  $("#nav-login").hidden = logged;
  $("#nav-logout").hidden = !logged;
  $("#who-chip").hidden = !logged;
  if (logged) {
    const label = session.name() || session.email() || "Mon compte";
    $("#who-name").textContent = label;
    $("#who-avatar").textContent = initials(label);
  }
}

function currentView() {
  const name = location.hash.replace(/^#\/?/, "") || "reserver";
  return VIEWS.includes(name) ? name : "reserver";
}

function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const y = id === "accueil" ? 0 : el.getBoundingClientRect().top + window.scrollY - 64;
  window.scrollTo({ top: y, behavior: reducedMotion() ? "auto" : "smooth" });
}

function goTo(id) {
  closeMenu();
  if (currentView() !== "reserver") {
    pendingScroll = id;
    location.hash = "#/reserver";
  } else {
    scrollToId(id);
  }
}

let lastView = null;
function route() {
  const view = currentView();
  if ((view === "reservations" || view === "admin") && !session.token()) {
    toast("Connectez-vous pour accéder à cette page.", true);
    location.hash = "#/connexion";
    return;
  }
  if (view === "admin" && session.role() !== "ADMIN") {
    toast("Cette page est réservée aux administrateurs.", true);
    location.hash = "#/reserver";
    return;
  }
  $$("[data-view]").forEach(s => s.hidden = s.dataset.view !== view);
  $$("[data-link]").forEach(a => {
    if (a.dataset.link === view) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  renderNav();
  closeMenu();

  const scrollTarget = view === "reserver" ? pendingScroll : null;
  if (scrollTarget) pendingScroll = null;
  if (view !== lastView) {
    if (scrollTarget) requestAnimationFrame(() => scrollToId(scrollTarget));
    else window.scrollTo({ top: 0, behavior: "instant" });
    if (lastView !== null) $("#main").focus({ preventScroll: true });
  } else if (scrollTarget) {
    scrollToId(scrollTarget);
  }
  lastView = view;
  updateHeader();

  if (view === "reserver") loadBooking();
  if (view === "reservations") loadMyReservations();
  if (view === "admin") loadAdmin();
  if (view === "connexion") { setAuthMode(authMode); checkServer(); }
}

function updateHeader() {
  const solid = window.scrollY > 24 || currentView() !== "reserver";
  $("#top").classList.toggle("solid", solid);
}
function closeMenu() {
  $("#top").classList.remove("open");
  $("#menu-btn").setAttribute("aria-expanded", "false");
  $("#menu-btn").setAttribute("aria-label", "Ouvrir le menu");
  $("#menu-btn").innerHTML = icon("menu");
}
function toggleMenu() {
  const open = !$("#top").classList.contains("open");
  $("#top").classList.toggle("open", open);
  $("#menu-btn").setAttribute("aria-expanded", String(open));
  $("#menu-btn").setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  $("#menu-btn").innerHTML = icon(open ? "x" : "menu");
}
