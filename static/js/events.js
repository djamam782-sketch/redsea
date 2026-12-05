/* =========================================================
   Événements
   ========================================================= */
document.addEventListener("click", e => {
  const goto = e.target.closest("[data-goto]");
  if (goto) { e.preventDefault(); goTo(goto.dataset.goto); return; }

  const tile = e.target.closest("#floor .tile[data-table]");
  if (tile && !tile.disabled) {
    const id = Number(tile.dataset.table);
    booking.selected = booking.selected === id ? null : id;
    booking.confirmed = null;
    syncFloorSelection();
    renderSelection();
    if (booking.selected != null && window.innerWidth <= 1080) {
      $("#selection").scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" });
    }
    return;
  }
  if (e.target.closest("#confirm-booking")) { confirmBooking(); return; }
  if (e.target.closest("#book-another")) { booking.confirmed = null; renderSelection(); syncFloorSelection(); return; }
  if (e.target.closest("#retry-search")) { searchTables(); return; }
  if (e.target.closest("#retry-my")) { loadMyReservations(); return; }

  const step = e.target.closest("[data-step]");
  if (step) {
    booking.party = Math.min(CONFIG.maxParty, Math.max(1, booking.party + Number(step.dataset.step)));
    renderParty();
    if (booking.tables) {
      // la disponibilité ne change pas : on recalcule les tables trop petites sans recharger
      const keep = booking.selected;
      renderFloor(booking.tables);
      const still = booking.tables.find(t => Number(pick(t, "id")) === keep && tileKind(t) === "free");
      booking.selected = still ? keep : null;
      syncFloorSelection();
      const free = booking.tables.filter(t => tileKind(t) === "free").length;
      $("#plan-status").innerHTML = `<span class="num">${esc(fmtDay(booking.date))} à ${esc(booking.time)}</span>, ${esc(plural(booking.party, "convive", "convives"))} · <span style="color:var(--accent-2)">${esc(plural(free, "table libre", "tables libres"))}</span>`;
      renderSelection();
    }
    return;
  }

  const adminCancel = e.target.closest("[data-admin-cancel]");
  if (adminCancel) { adminCancelRes(adminCancel); return; }

  const cancelBtn = e.target.closest("[data-cancel]");
  if (cancelBtn) { cancelReservation(cancelBtn.dataset.cancel, cancelBtn); return; }

  const modeBtn = e.target.closest("button[data-mode]");
  if (modeBtn) { setAuthMode(modeBtn.dataset.mode); return; }

  if (e.target.closest("#pw-toggle")) {
    const b = $("#pw-toggle"), inp = $("#a-pw");
    const show = inp.type === "password";
    inp.type = show ? "text" : "password";
    b.setAttribute("aria-pressed", String(show));
    b.setAttribute("aria-label", show ? "Masquer le mot de passe" : "Afficher le mot de passe");
    b.innerHTML = icon(show ? "eyeOff" : "eye");
    return;
  }

  const adminTabBtn = e.target.closest("[data-admin-tab]");
  if (adminTabBtn) { setAdminTab(adminTabBtn.dataset.adminTab); return; }

  const filterBtn = e.target.closest("[data-res-filter]");
  if (filterBtn) {
    admin.filter = filterBtn.dataset.resFilter;
    $$("[data-res-filter]").forEach(b => b.setAttribute("aria-pressed", String(b === filterBtn)));
    renderAdminReservations();
    return;
  }

  const toggleT = e.target.closest("[data-toggle-table]");
  if (toggleT) { toggleTable(toggleT); return; }

  const toggleU = e.target.closest("[data-toggle-user]");
  if (toggleU) { toggleUser(toggleU); return; }

  if (e.target.closest("#nav-logout")) { logout(); return; }
  if (e.target.closest("#menu-btn")) { toggleMenu(); return; }
  if (e.target.closest(".nav a")) closeMenu();
});

document.addEventListener("submit", e => {
  if (e.target.id === "search-form") { e.preventDefault(); searchTables(); }
  else if (e.target.id === "auth-form") submitAuth(e);
  else if (e.target.id === "add-table-form") addTable(e);
  else if (e.target.matches("[data-table-form]")) { e.preventDefault(); saveTableCapacity(e.target); }
});

$("#search-form").addEventListener("change", e => {
  const f = $("#search-form").elements;
  if (e.target.name === "date") {
    if (!f.date.value || f.date.value < todayISO()) f.date.value = todayISO();
    booking.date = f.date.value;
    renderSlots();
  }
  if (e.target.name === "time") booking.time = e.target.value;
  if (e.target.name === "vip") booking.vip = e.target.value;
  scheduleSearch();
});

$("#res-search").addEventListener("input", e => {
  admin.q = e.target.value;
  clearTimeout(admin._t);
  admin._t = setTimeout(renderAdminReservations, 150);
});

document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#top").classList.contains("open")) closeMenu(); });

let ticking = false;
window.addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => { updateHeader(); ticking = false; });
}, { passive: true });
window.addEventListener("hashchange", route);

document.addEventListener("change", e => {
  if (e.target.matches("[data-user-role]")) changeUserRole(e.target);
});
