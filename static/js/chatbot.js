/* =========================================================
   Petit assistant du site : répond à quelques questions fréquentes
   par mots-clés, en français ou en anglais selon la langue choisie.
   ========================================================= */
(function () {
  const EN = window.LANG === "en";
  const r = CONFIG.restaurant;
  const T = EN ? {
    title: "Red Sea assistant", open: "Open the assistant", close: "Close the assistant",
    hello: "Hello! I can answer questions about opening hours, booking, the menu, VIP tables and more. Pick a question or type yours.",
    ph: "Type your question…", send: "Send",
    chips: ["Opening hours", "How to book?", "Menu and prices", "VIP tables", "Cancel a booking", "Address"],
    fallback: "Sorry, I did not understand. Try: hours, book, menu, prices, VIP, cancel, address, phone, account or payment. You can also call us on " + r.phone + "."
  } : {
    title: "Assistant Red Sea", open: "Ouvrir l'assistant", close: "Fermer l'assistant",
    hello: "Bonjour ! Je réponds à vos questions sur les horaires, la réservation, la carte, les tables VIP et plus. Choisissez une question ou écrivez la vôtre.",
    ph: "Écrivez votre question…", send: "Envoyer",
    chips: ["Horaires", "Comment réserver ?", "Carte et prix", "Tables VIP", "Annuler une réservation", "Adresse"],
    fallback: "Désolé, je n'ai pas compris. Essayez : horaires, réserver, carte, prix, VIP, annuler, adresse, téléphone, compte ou paiement. Vous pouvez aussi nous appeler au " + r.phone + "."
  };

  const prices = CONFIG.menu.flatMap(s => s.dishes.map(d => d.price));
  const min = Math.min(...prices), max = Math.max(...prices);
  const h = CONFIG.holdMinutes / 60;

  // [mots-clés, réponse FR, réponse EN] : la première règle trouvée répond
  const RULES = [
    [["bonjour", "salut", "hello", "hi", "hey", "salam", "bonsoir"],
      "Bonjour et bienvenue chez Red Sea ! Que puis-je faire pour vous ?",
      "Hello and welcome to Red Sea! How can I help you?"],
    [["merci", "thank"], "Avec plaisir ! Bonne soirée chez Red Sea.", "You're welcome! Enjoy your evening at Red Sea."],
    [["annul", "cancel", "supprim"],
      "Connectez-vous, ouvrez « Mes réservations » puis cliquez sur « Annuler » à côté de la réservation. La table est libérée tout de suite.",
      "Log in, open “My bookings” and click “Cancel” next to the booking. The table is released at once."],
    [["vip"],
      "Les tables VIP sont placées dans les meilleurs coins de la salle. Pour en choisir une, sélectionnez « Tables VIP » dans le formulaire de réservation.",
      "VIP tables are in the best spots of the dining room. To pick one, choose “VIP tables” in the booking form."],
    [["horaire", "heure", "ouvert", "ferm", "hour", "open", "close", "time", "when", "quand"],
      `Nous sommes ouverts tous les jours, de ${CONFIG.slotStart} à ${CONFIG.slotEnd}, pour le déjeuner et le dîner.`,
      `We are open every day, from ${CONFIG.slotStart} to ${CONFIG.slotEnd}, for lunch and dinner.`],
    [["adresse", "où", "ou se", "trouv", "address", "where", "locat", "map"],
      `Red Sea se trouve ${r.address} (Djibouti-ville).`,
      `Red Sea is at ${r.address} (Djibouti City).`],
    [["téléphone", "telephone", "phone", "appeler", "call", "contact", "numéro"],
      `Vous pouvez nous appeler au ${r.phone}.`, `You can call us on ${r.phone}.`],
    [["prix", "price", "cher", "cost", "combien", "how much", "tarif"],
      `Tous nos plats coûtent entre ${min} et ${max} ${CONFIG.currency}. Rien ne dépasse ${max} ${CONFIG.currency}.`,
      `All our dishes cost between ${min} and ${max} ${CONFIG.currency}. Nothing is above ${max} ${CONFIG.currency}.`],
    [["carte", "menu", "plat", "dish", "manger", "eat", "food", "crabe", "crab", "moukbassa", "poisson", "fish", "crevette", "shrimp"],
      "Notre carte : fruits de mer et poissons. Crabe sauté, crevettes grillées, moukbassa, poisson grillé du jour, soupe de poisson… Tous les plats sont à 1 500 FDJ maximum. Voir la section « La carte ».",
      "Our menu: seafood and fish. Sautéed crab, grilled shrimp, moukbassa, grilled fish of the day, fish soup… Every dish is 1,500 FDJ or less. See the “Menu” section."],
    [["combien de personne", "groupe", "group", "people", "personne", "convive", "guest", "max"],
      `Une réservation peut aller jusqu'à ${CONFIG.maxParty} convives. Choisissez une table assez grande pour votre groupe.`,
      `A booking can be for up to ${CONFIG.maxParty} guests. Choose a table big enough for your group.`],
    [["durée", "duration", "long", "combien de temps"],
      `Votre table vous est gardée ${h} heures.`, `Your table is kept for you for ${h} hours.`],
    [["réserv", "reserv", "book", "table"],
      `Pour réserver : choisissez la date, le nombre de convives et l'heure, puis cliquez sur une table libre du plan et confirmez. Il faut être connecté. La table vous est gardée ${h} heures.`,
      `To book: choose the date, the number of guests and the time, then click a free table on the floor plan and confirm. You need to be logged in. The table is kept for you for ${h} hours.`],
    [["compte", "inscri", "connex", "connect", "account", "sign", "login", "log in", "register", "mot de passe", "password"],
      "Cliquez sur « Connexion » en haut, puis sur « Créer un compte » : il suffit d'un nom, d'un email et d'un mot de passe.",
      "Click “Log in” at the top, then “Create an account”: you only need a name, an email and a password."],
    [["pay", "paie", "carte bancaire", "acompte", "deposit", "argent", "money"],
      "La réservation est gratuite : aucun paiement en ligne. Vous réglez sur place, après le repas.",
      "Booking is free: there is no online payment. You pay at the restaurant, after your meal."]
  ];

  const clean = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function answer(q) {
    const t = " " + clean(q) + " ";
    for (const [keys, fr, en] of RULES) {
      if (keys.some(k => { const c = clean(k); return c.length <= 3 ? new RegExp("\\b" + c + "\\b").test(t) : t.includes(c); })) return EN ? en : fr;
    }
    return T.fallback;
  }

  document.body.insertAdjacentHTML("beforeend", `
    <div class="chat" data-no-i18n>
      <button type="button" class="chat-fab" id="chat-fab" aria-expanded="false" aria-controls="chat-panel" aria-label="${T.open}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="9" cy="10.5" r="1" fill="currentColor"/><circle cx="12" cy="10.5" r="1" fill="currentColor"/><circle cx="15" cy="10.5" r="1" fill="currentColor"/></svg>
      </button>
      <section class="chat-panel" id="chat-panel" role="dialog" aria-label="${T.title}" hidden>
        <header class="chat-head"><span>${T.title}</span>
          <button type="button" class="chat-x" id="chat-x" aria-label="${T.close}">×</button></header>
        <div class="chat-log" id="chat-log" aria-live="polite"></div>
        <div class="chat-chips">${T.chips.map(c => `<button type="button" class="chat-chip">${c}</button>`).join("")}</div>
        <form class="chat-form" id="chat-form">
          <input id="chat-in" type="text" autocomplete="off" maxlength="200" placeholder="${T.ph}" aria-label="${T.ph}">
          <button type="submit" class="btn small">${T.send}</button>
        </form>
      </section>
    </div>`);

  const fab = document.getElementById("chat-fab"), panel = document.getElementById("chat-panel");
  const log = document.getElementById("chat-log"), input = document.getElementById("chat-in");
  function say(text, who) {
    const p = document.createElement("p");
    p.className = "chat-msg " + who;
    p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  }
  function ask(q) {
    q = q.trim();
    if (!q) return;
    say(q, "me");
    setTimeout(() => say(answer(q), "bot"), 250);
  }
  function toggle(open) {
    panel.hidden = !open;
    fab.setAttribute("aria-expanded", String(open));
    fab.setAttribute("aria-label", open ? T.close : T.open);
    if (open) { if (!log.childElementCount) say(T.hello, "bot"); input.focus(); }
  }
  fab.addEventListener("click", () => toggle(panel.hidden));
  document.getElementById("chat-x").addEventListener("click", () => { toggle(false); fab.focus(); });
  panel.addEventListener("keydown", e => { if (e.key === "Escape") { toggle(false); fab.focus(); } });
  panel.querySelectorAll(".chat-chip").forEach(b => b.addEventListener("click", () => ask(b.textContent)));
  document.getElementById("chat-form").addEventListener("submit", e => { e.preventDefault(); ask(input.value); input.value = ""; });
})();
