/* =========================================================
   Mes réservations
   ========================================================= */
function resCard(r, i, past) {
  const status = String(pick(r, "status") || "CONFIRMED").toUpperCase();
  const cancelled = status === "CANCELLED";
  const p = splitDT(pick(r, "date_time", "start_time", "date_time"));
  const party = Number(pick(r, "party_size")) || 0;
  const label = cancelled ? "Annulée" : (past ? "Passée" : "Confirmée");
  return `
    <li class="res ${past || cancelled ? "is-past" : ""}" style="--i:${i}">
      <div class="date-block" aria-hidden="true"><span class="d">${p ? p.day : "?"}</span><span class="m">${p ? esc(p.month) : ""}</span></div>
      <div class="res-main">
        <h3>Table ${esc(pick(r, "table_number", "table_id", "table"))}</h3>
        <div class="res-meta">
          <span>${icon("calendar")}${p ? esc(p.weekday) : ""}</span>
          <span class="num">${icon("clock")}${p ? esc(p.time) : ""}</span>
          ${party ? `<span>${icon("users")}${esc(plural(party, "convive", "convives"))}</span>` : ""}
        </div>
      </div>
      <div class="res-side">
        <span class="status ${cancelled ? "cancelled" : "confirmed"}">${label}</span>
        ${!cancelled && !past ? `<button type="button" class="btn ghost small" data-cancel="${esc(pick(r, "id"))}">Annuler</button>` : ""}
      </div>
    </li>`;
}

async function loadMyReservations() {
  const box = $("#my-list");
  box.innerHTML = `<p class="loading-line">Chargement de vos réservations…</p>`;
  try {
    const data = await api("GET", ENDPOINTS.myReservations);
    const items = Array.isArray(data) ? data : (data?.reservations || []);
    if (!items.length) {
      box.innerHTML = `
        <div class="empty">
          <h3>Aucune réservation pour l'instant</h3>
          <p>Choisissez une date et votre place dans la salle, la réservation apparaîtra ici.</p>
          <button type="button" class="btn" data-goto="reserver">Réserver une table</button>
        </div>`;
      return;
    }
    const now = new Date();
    const when = r => new Date(pick(r, "date_time", "start_time", "date_time"));
    const isCancelled = r => String(pick(r, "status") || "").toUpperCase() === "CANCELLED";
    const upcoming = items.filter(r => when(r) >= now && !isCancelled(r)).sort((a, b) => when(a) - when(b));
    const past = items.filter(r => !(when(r) >= now && !isCancelled(r))).sort((a, b) => when(b) - when(a));
    box.innerHTML = `
      <h2 class="group-title" style="margin-top:0">À venir <span class="count num">${upcoming.length}</span></h2>
      ${upcoming.length ? `<ul class="res-list">${upcoming.map((r, i) => resCard(r, i, false)).join("")}</ul>`
        : `<p class="muted">Aucune table à venir. <button type="button" class="link" data-goto="reserver">Réserver une table</button></p>`}
      ${past.length ? `<h2 class="group-title">Passées et annulées <span class="count num">${past.length}</span></h2>
        <ul class="res-list">${past.map((r, i) => resCard(r, i, when(r) < now)).join("")}</ul>` : ""}`;
  } catch (err) {
    box.innerHTML = `<div class="empty"><h3>Impossible d'afficher vos réservations</h3><p>${esc(err.message)}</p><button type="button" class="btn ghost" id="retry-my">Réessayer</button></div>`;
  }
}

async function cancelReservation(id, btn) {
  const ok = await confirmDialog({
    title: "Annuler cette réservation",
    text: "La table sera libérée pour d'autres clients. Cette action ne peut pas être annulée.",
    ok: "Annuler la réservation", danger: true
  });
  if (!ok) return;
  setLoading(btn, true);
  try {
    await api("PUT", ENDPOINTS.cancel(id));
    const li = btn.closest(".res");
    if (li && !reducedMotion()) { li.classList.add("is-leaving"); await sleep(280); }
    toast("Réservation annulée");
    loadMyReservations();
  } catch (err) {
    toast(err.message, true);
    setLoading(btn, false);
  }
}
