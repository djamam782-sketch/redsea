/* =========================================================
   Administration
   ========================================================= */
let adminTab = "tables";
const admin = { tables: [], users: [], reservations: [], filter: "all", q: "" };

function setAdminTab(tab) {
  adminTab = tab;
  $$("[data-admin-tab]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.adminTab === tab)));
  $("#admin-tables").hidden = tab !== "tables";
  $("#admin-users").hidden = tab !== "users";
  $("#admin-reservations").hidden = tab !== "reservations";
  renderAdminTab();
}

async function loadAdmin() {
  $("#admin-stats").innerHTML = `<p class="loading-line">Chargement…</p>`;
  const [t, u, r] = await Promise.allSettled([
    api("GET", ENDPOINTS.tables, { query: { date_time: `${todayISO()}T${CONFIG.slotStart}:00` } }),
    api("GET", ENDPOINTS.adminUsers),
    api("GET", ENDPOINTS.adminReservations)
  ]);
  const list = (res, key) => res.status === "fulfilled" ? (Array.isArray(res.value) ? res.value : (res.value?.[key] || [])) : null;
  admin.tables = list(t, "tables") || [];
  admin.users = list(u, "users") || [];
  admin.reservations = list(r, "reservations") || [];
  const failed = [t, u, r].find(x => x.status === "rejected");
  if (failed) toast(failed.reason.message, true);
  renderAdminStats();
  setAdminTab(adminTab);
}

function renderAdminStats() {
  const isOos = t => String(pick(t, "state", "status") || "").toUpperCase() === "OUT_OF_SERVICE";
  const active = admin.tables.filter(t => !isOos(t));
  const seats = active.reduce((s, t) => s + Number(pick(t, "capacity") || 0), 0);
  const today = todayISO();
  const conf = admin.reservations.filter(r => String(pick(r, "status") || "").toUpperCase() !== "CANCELLED");
  const todayRes = conf.filter(r => String(pick(r, "date_time", "start_time") || "").startsWith(today));
  const covers = todayRes.reduce((s, r) => s + Number(pick(r, "party_size") || 0), 0);
  const suspended = admin.users.filter(isSusp).length;
  $("#admin-stats").innerHTML = `
    <div class="stat lead"><div class="stat-label">Réservations aujourd'hui</div><div class="stat-value num">${todayRes.length}</div><div class="stat-note">${esc(plural(covers, "couvert attendu", "couverts attendus"))}</div></div>
    <div class="stat"><div class="stat-label">Tables en service</div><div class="stat-value num">${active.length}<span class="muted" style="font-size:.5em"> / ${admin.tables.length}</span></div><div class="stat-note">${esc(plural(seats, "place", "places"))} en salle</div></div>
    <div class="stat"><div class="stat-label">Réservations confirmées</div><div class="stat-value num">${conf.length}</div><div class="stat-note">${esc(plural(admin.reservations.length - conf.length, "annulée", "annulées"))} au total</div></div>
    <div class="stat"><div class="stat-label">Comptes clients</div><div class="stat-value num">${admin.users.length}</div><div class="stat-note">${esc(plural(suspended, "suspendu", "suspendus"))}</div></div>`;
  $('[data-count="tables"]').textContent = admin.tables.length;
  $('[data-count="users"]').textContent = admin.users.length;
  $('[data-count="reservations"]').textContent = admin.reservations.length;
}

function renderAdminTab() {
  if (adminTab === "tables") renderAdminTables();
  if (adminTab === "users") renderAdminUsers();
  if (adminTab === "reservations") renderAdminReservations();
}

async function refreshAdminTables() {
  const data = await api("GET", ENDPOINTS.tables, { query: { date_time: `${todayISO()}T${CONFIG.slotStart}:00` } });
  admin.tables = Array.isArray(data) ? data : (data?.tables || []);
  renderAdminStats(); renderAdminTables();
}

function renderAdminTables() {
  const box = $("#tables-admin-list");
  if (!admin.tables.length) { box.innerHTML = `<div class="empty" style="grid-column:1/-1"><h3>Aucune table</h3><p>Ajoutez votre première table avec le formulaire ci-dessus.</p></div>`; return; }
  box.innerHTML = admin.tables.map((t, i) => {
    const id = pick(t, "id");
    const c = pick(t, "capacity");
    const oos = String(pick(t, "state", "status") || "").toUpperCase() === "OUT_OF_SERVICE";
    return `
      <form class="atable ${oos ? "is-oos" : ""}" style="--i:${i}" data-table-form="${esc(id)}">
        <div class="atable-head">
          <h3>Table ${esc(tnum(t))}${t.is_vip ? ` <span class="role admin">VIP</span>` : ""}</h3>
          <span class="status ${oos ? "cancelled" : "confirmed"}">${oos ? "Hors service" : "En service"}</span>
        </div>
        <div class="atable-row">
          <div class="field">
            <label class="field-label" for="cap-${esc(id)}">Couverts</label>
            <input class="input num" id="cap-${esc(id)}" type="number" name="capacity" min="1" max="30" value="${esc(c)}" required>
          </div>
          <button type="submit" class="btn ghost small" style="min-height:40px">Enregistrer</button>
        </div>
        <div class="field" style="margin:0 0 12px"><label class="field-label" for="kind-${esc(id)}">Statut</label>
          <select class="input" id="kind-${esc(id)}" name="kind"><option value="standard" ${t.is_vip ? "" : "selected"}>Standard</option><option value="vip" ${t.is_vip ? "selected" : ""}>VIP</option></select></div>
        <button type="button" class="btn ghost small block" data-toggle-table="${esc(id)}" data-oos="${oos}">
          ${oos ? "Remettre en service" : "Mettre hors service"}
        </button>
      </form>`;
  }).join("");
}

function renderAdminUsers() {
  const box = $("#users-admin-list");
  if (!admin.users.length) { box.innerHTML = `<li class="arow"><span class="muted">Aucun compte.</span></li>`; return; }
  box.innerHTML = admin.users.map((u, i) => {
    const id = pick(u, "id");
    const suspended = isSusp(u);
    const role = String(pick(u, "role") || "USER").toUpperCase();
    const name = pick(u, "full_name", "name") || pick(u, "email");
    const isMe = pick(u, "email") === session.email();
    return `
      <li class="arow" style="--i:${i}">
        <div class="arow-who"><span class="avatar">${esc(initials(name))}</span>
          <div><strong>${esc(name)}${isMe ? ` <span class="muted" style="font-weight:400">(vous)</span>` : ""}</strong><small>${esc(pick(u, "email") || "")}</small></div>
        </div>
        <div class="meta hide-sm">${isMe ? `<span class="role ${role === "ADMIN" ? "admin" : ""}">${role === "ADMIN" ? "Admin" : "User"}</span>` : `<select class="input" style="min-height:40px;padding:6px 10px" data-user-role="${esc(id)}" aria-label="Rôle de ${esc(name)}"><option value="USER" ${role === "ADMIN" ? "" : "selected"}>User</option><option value="ADMIN" ${role === "ADMIN" ? "selected" : ""}>Admin</option></select>`}</div>
        <div class="meta hide-sm"><span class="status ${suspended ? "suspended" : "confirmed"}">${suspended ? "Suspendu" : "Actif"}</span></div>
        <div>${isMe ? "" : `<button type="button" class="btn ${suspended ? "ghost" : "danger"} small" data-toggle-user="${esc(id)}" data-suspended="${suspended}" data-name="${esc(name)}">${suspended ? "Réactiver" : "Suspendre"}</button>`}</div>
      </li>`;
  }).join("");
}

function renderAdminReservations() {
  const list = $("#admin-res-list");
  const q = admin.q.trim().toLowerCase();
  const items = admin.reservations
    .filter(r => {
      const c = String(pick(r, "status") || "").toUpperCase() === "CANCELLED";
      if (admin.filter === "confirmed" && c) return false;
      if (admin.filter === "cancelled" && !c) return false;
      if (!q) return true;
      return String(pick(r, "user_email", "user_id") ?? "").toLowerCase().includes(q) || String(pick(r, "table_number", "table_id", "table")) === q.replace(/^table\s*/, "");
    })
    .sort((a, b) => new Date(pick(b, "date_time", "start_time")) - new Date(pick(a, "date_time", "start_time")));
  if (!items.length) { list.innerHTML = `<li class="arow"><span class="muted">Aucune réservation ne correspond.</span></li>`; return; }
  list.innerHTML = items.map((r, i) => {
    const cancelled = String(pick(r, "status") || "").toUpperCase() === "CANCELLED";
    const p = splitDT(pick(r, "date_time", "start_time"));
    const email = pick(r, "user_email", "user_id") ?? "";
    const party = Number(pick(r, "party_size")) || 0;
    return `
      <li class="arow" style="--i:${Math.min(i, 12)}">
        <div class="arow-who"><span class="avatar">${esc(initials(String(email)))}</span>
          <div><strong>Table ${esc(pick(r, "table_number", "table_id", "table"))}${party ? ` · ${esc(plural(party, "convive", "convives"))}` : ""}</strong><small>${esc(email)}</small></div>
        </div>
        <div class="meta hide-sm">${p ? esc(p.weekday) : ""}</div>
        <div class="meta num hide-sm">${p ? esc(p.time) : ""}</div>
        <div style="display:flex;gap:12px;align-items:center;justify-content:flex-end">
          <span class="status ${cancelled ? "cancelled" : "confirmed"}">${cancelled ? "Annulée" : "Confirmée"}</span>
          ${!cancelled ? `<button type="button" class="btn danger small" data-admin-cancel="${esc(pick(r, "id"))}">Annuler</button>` : ""}
        </div>
      </li>`;
  }).join("");
}

async function adminCancelRes(btn) {
  const ok = await confirmDialog({ title: "Annuler cette réservation", text: "La table sera libérée. Cette action ne peut pas être annulée.", ok: "Annuler la réservation", danger: true });
  if (!ok) return;
  setLoading(btn, true);
  try {
    await api("PUT", ENDPOINTS.cancel(btn.dataset.adminCancel));
    toast("Réservation annulée");
    const data = await api("GET", ENDPOINTS.adminReservations);
    admin.reservations = Array.isArray(data) ? data : (data?.reservations || []);
    renderAdminStats(); renderAdminReservations();
    booking.tables = null;
  } catch (err) { toast(err.message, true); setLoading(btn, false); }
}

async function addTable(e) {
  e.preventDefault();
  const btn = e.target.querySelector("[type=submit]");
  const capacity = Number(e.target.elements.capacity.value);
  const count = Number(e.target.elements.count.value);
  const is_vip = e.target.elements.kind.value === "vip";
  if (!count || count < 1 || count > 100) { toast("Indiquez un nombre de tables entre 1 et 100.", true); return; }
  if (!capacity || capacity < 1) { toast("Indiquez un nombre de couverts entre 1 et 30.", true); return; }
  setLoading(btn, true);
  try {
    await api("POST", ENDPOINTS.adminTablesBulk, { body: { count, capacity, is_vip } });
    toast(`${plural(count, "table ajoutée", "tables ajoutées")} (${is_vip ? "VIP" : "standard"}), ${plural(capacity, "couvert", "couverts")} chacune`);
    await refreshAdminTables();
    booking.tables = null;
  } catch (err) { toast(err.message, true); }
  finally { setLoading(btn, false); }
}

async function saveTableCapacity(form) {
  const id = form.dataset.tableForm;
  const btn = form.querySelector("[type=submit]");
  const capacity = Number(form.elements.capacity.value);
  setLoading(btn, true);
  try {
    await api("PUT", ENDPOINTS.adminTable(id), { body: { capacity, is_vip: form.elements.kind.value === "vip" } });
    toast(`Table ${id}, ${plural(capacity, "couvert", "couverts")}`);
    const t = admin.tables.find(t => String(pick(t, "id")) === String(id));
    if (t) { t.capacity = capacity; t.is_vip = form.elements.kind.value === "vip"; }
    renderAdminStats(); renderAdminTables();
    booking.tables = null;
  } catch (err) { toast(err.message, true); }
  finally { setLoading(btn, false); }
}

async function toggleTable(btn) {
  const id = btn.dataset.toggleTable;
  const nowOos = btn.dataset.oos === "true";
  if (!nowOos) {
    const ok = await confirmDialog({ title: `Mettre la table ${id} hors service`, text: "Elle n'apparaîtra plus comme disponible pour les clients, jusqu'à ce que vous la remettiez en service.", ok: "Mettre hors service", danger: true });
    if (!ok) return;
  }
  setLoading(btn, true);
  try {
    await api("PUT", ENDPOINTS.adminTable(id), { body: { status: nowOos ? "AVAILABLE" : "OUT_OF_SERVICE" } });
    toast(nowOos ? `Table ${id} remise en service` : `Table ${id} mise hors service`);
    await refreshAdminTables();
    booking.tables = null;
  } catch (err) { toast(err.message, true); setLoading(btn, false); }
}

async function toggleUser(btn) {
  const id = btn.dataset.toggleUser;
  const wasSuspended = btn.dataset.suspended === "true";
  if (!wasSuspended) {
    const ok = await confirmDialog({ title: "Suspendre ce compte", text: `${btn.dataset.name} ne pourra plus se connecter ni réserver. Vous pourrez le réactiver à tout moment.`, ok: "Suspendre", danger: true });
    if (!ok) return;
  }
  setLoading(btn, true);
  try {
    await api("PUT", ENDPOINTS.adminUser(id), { body: { status: wasSuspended ? "ACTIVE" : "SUSPENDED" } });
    toast(wasSuspended ? "Compte réactivé" : "Compte suspendu");
    const u = admin.users.find(u => String(pick(u, "id")) === String(id));
    if (u) { u.status = wasSuspended ? "ACTIVE" : "SUSPENDED"; u.is_suspended = !wasSuspended; }
    renderAdminStats(); renderAdminUsers();
  } catch (err) { toast(err.message, true); setLoading(btn, false); }
}

async function changeUserRole(sel) {
  const id = sel.dataset.userRole;
  const u = admin.users.find(u => String(pick(u, "id")) === String(id));
  const previous = u ? String(pick(u, "role") || "USER").toUpperCase() : "USER";
  try {
    await api("PUT", ENDPOINTS.adminUserRole(id), { body: { role: sel.value } });
    if (u) u.role = sel.value;
    toast(sel.value === "ADMIN" ? "Compte promu administrateur" : "Compte repassé en utilisateur");
  } catch (err) { sel.value = previous; toast(err.message, true); }
}
