/* =========================================================
   Réservation
   ========================================================= */
const booking = { date: todayISO(), time: null, party: 2, vip: "any", tables: null, selected: null, confirmed: null, seq: 0 };

function renderSlots() {
  const slots = timeSlots();
  const isToday = booking.date === todayISO();
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const groups = [
    { name: "Midi", list: slots.filter(t => toMin(t) < toMin(CONFIG.eveningFrom)) },
    { name: "Soir", list: slots.filter(t => toMin(t) >= toMin(CONFIG.eveningFrom)) }
  ].filter(g => g.list.length);
  const enabled = t => !isToday || toMin(t) > nowMin;
  if (!booking.time || !enabled(booking.time)) booking.time = slots.find(enabled) || null;

  $("#slots").innerHTML = groups.map(g => `
    <div class="slot-group">
      <span class="slot-group-name">${g.name}</span>
      <div class="slot-grid">
        ${g.list.map(t => `
          <label class="slot">
            <input type="radio" name="time" value="${t}" ${t === booking.time ? "checked" : ""} ${enabled(t) ? "" : "disabled"} aria-label="${t}${enabled(t) ? "" : ", passé"}">
            <span>${t}</span>
          </label>`).join("")}
      </div>
    </div>`).join("") + (booking.time ? "" : `<p class="field-hint">Plus aucun créneau aujourd'hui. Choisissez une autre date.</p>`);
}

function renderParty() {
  $("#party-out").textContent = booking.party;
  $("#search-form").elements.party.value = booking.party;
  $('[data-step="-1"]').disabled = booking.party <= 1;
  $('[data-step="1"]').disabled = booking.party >= CONFIG.maxParty;
}

function initBookingForm() {
  const f = $("#search-form").elements;
  f.date.min = todayISO();
  f.date.value = booking.date;
  renderSlots();
  renderParty();
}

function isFuture(date, time) { return new Date(`${date}T${time}:00`) > new Date(); }

let firstBookingLoad = true;
function loadBooking() {
  initReveal();
  if (firstBookingLoad || !booking.tables) { firstBookingLoad = false; searchTables(); }
  else { renderSelection(); }
}

let searchTimer;
function scheduleSearch() { clearTimeout(searchTimer); searchTimer = setTimeout(searchTables, 180); }

async function searchTables() {
  const { date, time, party } = booking;
  booking.selected = null;
  booking.confirmed = null;
  if (!date || !time) {
    booking.tables = null;
    $("#plan-status").textContent = "";
    renderFloorEmpty("Choisissez une date et une heure pour voir les tables disponibles.");
    renderSelection();
    return;
  }
  if (!isFuture(date, time)) {
    booking.tables = null;
    renderFloorEmpty("Ce créneau est déjà passé. Choisissez une heure à venir.");
    renderSelection();
    return;
  }
  const seq = ++booking.seq;
  $("#plan-status").textContent = "Chargement de la salle…";
  renderFloorSkeleton();
  renderSelection();
  try {
    const data = await api("GET", ENDPOINTS.tables, { query: { date_time: `${date}T${time}:00` } });
    if (seq !== booking.seq) return;
    booking.tables = Array.isArray(data) ? data : (data?.tables || []);
    const free = booking.tables.filter(t => tileKind(t) === "free").length;
    $("#plan-status").innerHTML = booking.tables.length
      ? `<span class="num">${esc(fmtDay(date))} à ${esc(time)}</span>, ${esc(plural(party, "convive", "convives"))} · <span style="color:var(--accent-2)">${esc(plural(free, "table libre", "tables libres"))}</span>`
      : "Aucune table n'est configurée pour le moment.";
    renderFloor(booking.tables);
    renderSelection();
  } catch (err) {
    if (seq !== booking.seq) return;
    booking.tables = null;
    $("#plan-status").textContent = "";
    if (err.status === 0) {
      renderFloorEmpty("Le serveur ne répond pas. Vérifiez qu'il est lancé, puis réessayez.", true);
    } else if ((err.status === 401 || err.status === 403) && !session.token()) {
      renderFloorEmpty("Connectez-vous pour voir les tables disponibles et réserver.");
      $("#floor .floor-empty").insertAdjacentHTML("beforeend", `<a class="btn small" href="#/connexion">Se connecter</a>`);
    } else {
      renderFloorEmpty(err.message);
      toast(err.message, true);
    }
    renderSelection();
  }
}

function tileKind(t) {
  const st = String(pick(t, "state", "availability") || "FREE").toUpperCase();
  const c = Number(pick(t, "capacity") || 0);
  if (st === "OUT_OF_SERVICE") return "oos";
  if (st === "RESERVED") return "reserved";
  if (c < booking.party) return "small";
  if (booking.vip !== "any" && !!t.is_vip !== (booking.vip === "vip")) return "small";
  return "free";
}
const kindLabel = (t, kind) => kind === "small" && Number(pick(t, "capacity") || 0) >= booking.party ? "Autre type" : KIND_LABEL[kind];
const KIND_LABEL = { free: "Libre", reserved: "Réservée", oos: "Hors service", small: "Trop petite" };
const shapeOf = c => c <= 2 ? "round" : (c >= 6 ? "long" : "square");

function chairsHTML(c, shape) {
  const n = Math.max(1, Math.min(c, 10));
  const pos = [];
  if (shape === "long") {
    const top = Math.ceil(n / 2), bot = n - top;
    for (let i = 0; i < top; i++) pos.push([22 + 56 * (i + .5) / top, 13]);
    for (let i = 0; i < bot; i++) pos.push([22 + 56 * (i + .5) / bot, 87]);
  } else {
    const r = shape === "round" ? 36 : 38;
    for (let i = 0; i < n; i++) {
      const a = (-90 + i * 360 / n) * Math.PI / 180;
      pos.push([50 + r * Math.cos(a), 50 + r * Math.sin(a)]);
    }
  }
  return pos.map(([x, y]) => `<span class="chair" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%"></span>`).join("");
}

function renderFloorEmpty(msg, withRetry = false) {
  $("#floor").innerHTML = `
    <div class="floor-empty">
      <p>${esc(msg)}</p>
      ${withRetry ? `<div style="display:flex;justify-content:center"><button type="button" class="btn small" id="retry-search">Réessayer</button></div>` : ""}
    </div>`;
}

function renderFloorSkeleton() {
  const caps = [2, 4, 2, 6, 4, 2, 4, 2];
  $("#floor").innerHTML = caps.map((c, i) => {
    const shape = shapeOf(c);
    return `<div class="tile sk ${shape}" style="--i:${i}" aria-hidden="true">
      <div class="stage"><span class="tabletop">0</span></div><div class="tile-cap"><span>.</span></div></div>`;
  }).join("");
}

function renderFloor(tables) {
  if (!tables.length) { renderFloorEmpty("Aucune table n'est configurée pour le moment."); return; }
  $("#floor").innerHTML = tables.map((t, i) => {
    const id = pick(t, "id");
    const c = Number(pick(t, "capacity") || 0);
    const kind = tileKind(t);
    const shape = shapeOf(c);
    return `<button type="button" class="tile ${kind} ${shape}" style="--i:${i}" data-table="${esc(id)}"
              ${kind !== "free" ? "disabled" : ""} aria-pressed="false"
              aria-label="Table ${esc(tnum(t))}, ${c} couverts${t.is_vip ? ", VIP" : ""}, ${kindLabel(t, kind)}">
              <span class="stage" aria-hidden="true">${chairsHTML(c, shape)}<span class="tabletop">${esc(tnum(t))}</span></span>
              <span class="tile-cap" aria-hidden="true"><span class="num">${c} couverts${t.is_vip ? " · VIP" : ""}</span><b data-state>${kindLabel(t, kind)}</b></span>
            </button>`;
  }).join("");
}

function syncFloorSelection() {
  $$("#floor .tile[data-table]").forEach(el => {
    const on = Number(el.dataset.table) === booking.selected;
    el.classList.toggle("is-selected", on);
    el.setAttribute("aria-pressed", String(on));
    const st = el.querySelector("[data-state]");
    if (st && el.classList.contains("free")) st.textContent = on ? "Votre table" : "Libre";
  });
}

function renderSelection() {
  const box = $("#selection");
  if (booking.confirmed) {
    const c = booking.confirmed;
    box.innerHTML = `
      <div class="carton" role="status">${cartonInner({ ...c, stub: `<span>Bonne soirée</span><span class="stamp">${icon("check")}Confirmée</span>` })}</div>
      <div class="actions">
        <a class="btn" href="#/reservations">Voir mes réservations</a>
        <button type="button" class="btn ghost" id="book-another">Réserver une autre table</button>
      </div>`;
    return;
  }
  const sel = booking.tables && booking.selected != null
    ? booking.tables.find(t => Number(pick(t, "id")) === booking.selected) : null;

  if (!sel) {
    box.innerHTML = booking.tables && booking.tables.length
      ? `<div class="panel"><p class="hint">${icon("info")}<span>Choisissez une table libre dans la salle. Les tables trop petites pour votre groupe sont grisées.</span></p></div>`
      : "";
    return;
  }
  const loggedIn = !!session.token();
  box.innerHTML = `
    <div class="carton">${cartonInner({
      table: tnum(sel), date: booking.date, time: booking.time, party: booking.party,
      stub: `<span class="num">${esc(pick(sel, "capacity"))} couverts</span><span>À confirmer</span>`
    })}</div>
    <div class="actions">
      <button type="button" class="btn block" id="confirm-booking">${loggedIn ? "Confirmer la réservation" : "Se connecter pour réserver"}</button>
    </div>`;
}

async function confirmBooking() {
  if (!session.token()) {
    toast("Connectez-vous pour confirmer, votre table reste sélectionnée");
    location.hash = "#/connexion";
    return;
  }
  if (booking.selected == null) return;
  const btn = $("#confirm-booking");
  setLoading(btn, true);
  try {
    await api("POST", ENDPOINTS.reservations, {
      body: { table_id: booking.selected, date_time: `${booking.date}T${booking.time}:00`, party_size: booking.party }
    });
    const selT = (booking.tables || []).find(t => Number(pick(t, "id")) === booking.selected);
    const confirmed = { table: selT ? tnum(selT) : booking.selected, date: booking.date, time: booking.time, party: booking.party };
    toast(`Table ${confirmed.table} réservée pour ${confirmed.time}`);
    // rafraîchit la salle puis affiche le carton confirmé
    const data = await api("GET", ENDPOINTS.tables, { query: { date_time: `${booking.date}T${booking.time}:00` } }).catch(() => null);
    if (data) { booking.tables = Array.isArray(data) ? data : (data?.tables || []); renderFloor(booking.tables); }
    booking.selected = null;
    booking.confirmed = confirmed;
    renderSelection();
  } catch (err) {
    toast(err.message, true);
    setLoading(btn, false);
    if (err.status === 401) renderSelection();
    if (err.status === 400) searchTables();
  }
}
