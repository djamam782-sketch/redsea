/* Charge les composants HTML, puis les scripts, dans le bon ordre.
   Ouvrez le site par http://127.0.0.1:8000/app/ (serveur lancé) ou avec Live Server.
   Si une partie manque, ce fichier affiche un message clair au lieu d'une page vide. */
(async function () {
  const SCRIPTS = ["config.js", "helpers.js", "icons.js", "storage.js", "ui.js", "dates.js", "api.js", "router.js", "home.js", "booking.js", "my-reservations.js", "auth.js", "admin.js", "events.js", "background.js", "chatbot.js", "main.js"];

  const showProblem = window.siteProblem;   // défini dans index.html

  window.addEventListener("error", e => {
    const where = e.filename ? " (" + e.filename.split("/").slice(-2).join("/") + ":" + e.lineno + ")" : "";
    showProblem("Une erreur est survenue dans le site", (e.message || "") + where);
  });

  const HELP = window.SITE_HELP;

  const slots = [...document.querySelectorAll("[data-include]")];
  try {
    const parts = await Promise.all(slots.map(async el => {
      const file = el.dataset.include;
      let res;
      try { res = await fetch(file); }
      catch { throw new Error(location.protocol === "file:"
        ? "Le site est ouvert en double-cliquant sur le fichier. Utilisez http://127.0.0.1:8000/app/ à la place."
        : "impossible de lire " + file); }
      if (!res.ok) throw new Error("fichier introuvable : " + file);
      return res.text();
    }));
    slots.forEach((el, i) => { el.insertAdjacentHTML("beforebegin", parts[i]); el.remove(); });

    if (!getComputedStyle(document.documentElement).getPropertyValue("--accent").trim())
      throw new Error("fichier introuvable : le dossier css/");

    for (const name of SCRIPTS) {
      await new Promise((ok, fail) => {
        const s = document.createElement("script");
        s.src = "js/" + name;
        s.onload = ok;
        s.onerror = () => fail(new Error("fichier introuvable : js/" + name));
        document.body.appendChild(s);
      });
    }
  } catch (err) {
    showProblem("Le site ne peut pas démarrer", err.message + "<br><br>" + HELP);
  }
})();
