/* =========================================================
   Contenu de la vitrine
   ========================================================= */
function renderStatic() {
  const r = CONFIG.restaurant;
  const map = {
    name: r.name, city: r.city, address: r.address, phone: r.phone, openDays: r.openDays,
    hours: `${CONFIG.slotStart} – ${CONFIG.slotEnd}`,
    hold: plural(CONFIG.holdMinutes / 60, "heure", "heures"),
    maxParty: plural(CONFIG.maxParty, "convive", "convives")
  };
  $$("[data-r]").forEach(el => { if (map[el.dataset.r] != null) el.textContent = map[el.dataset.r]; });
  document.title = `${r.name} · Réserver une table`;

  $("#menu").innerHTML = CONFIG.menu.map((col, ci) => `
    <div class="menu-col reveal" style="--rd:${ci}">
      <h3>${esc(col.title)}</h3>
      ${col.dishes.map(d => `
        <div class="dish">
          <div class="dish-line">
            <span class="dish-name">${esc(d.name)}</span>
            <span class="dish-dots" aria-hidden="true"></span>
            <span class="dish-price">${esc(Number(d.price).toLocaleString("fr-FR"))} ${esc(CONFIG.currency)}</span>
          </div>
          <p>${esc(d.desc)}</p>
        </div>`).join("")}
    </div>`).join("");

  // Le carton de la scène d'accueil : le prochain samedi à 20:30
  const d = new Date(); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7));
  const iso = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $("#hero-carton").innerHTML = cartonInner({ table: 7, date: iso, time: "20:30", party: 2, stub: `<span>${esc(r.name)}</span><span class="stamp">${icon("check")}Confirmée</span>` });
}

function cartonInner({ table, date, time, party, stub }) {
  return `
    <div class="carton-label"><span>Réservation</span><span class="num">${esc(time)}</span></div>
    <h3>Table ${esc(table)}</h3>
    <div class="filet"><i></i></div>
    <dl>
      <dt>Date</dt><dd>${esc(fmtDay(date))}</dd>
      <dt>Heure</dt><dd class="num">${esc(time)}</dd>
      <dt>Convives</dt><dd class="num">${esc(party)}</dd>
      <dt>Durée</dt><dd>${esc(plural(CONFIG.holdMinutes / 60, "heure", "heures"))}</dd>
    </dl>
    <div class="carton-stub">${stub}</div>`;
}

function initReveal() {
  const els = $$(".reveal:not(.in)");
  if (!("IntersectionObserver" in window) || reducedMotion()) { els.forEach(e => e.classList.add("in")); return; }
  if (!initReveal.io) {
    initReveal.io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); initReveal.io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: .08 });
  }
  els.forEach(e => initReveal.io.observe(e));
}
