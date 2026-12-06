/* =========================================================
   Langue du site : français (par défaut) ou anglais.
   Le site est écrit en français. En anglais, ce fichier traduit
   tout le texte affiché, y compris celui créé plus tard par le
   JavaScript (MutationObserver). Changer de langue recharge la page.
   ========================================================= */
(function () {
  const KEY = "resto.lang";
  let lang = "fr";
  try { lang = localStorage.getItem(KEY) === "en" ? "en" : "fr"; } catch {}
  window.LANG = lang;
  window.LOCALE = lang === "en" ? "en-GB" : "fr-FR";
  window.setLang = l => { try { localStorage.setItem(KEY, l); } catch {} location.reload(); };
  document.documentElement.lang = lang;

  // ---------- phrases exactes (français -> anglais)
  const D = {
    // page, en-tête, pied de page
    "Aller au contenu": "Skip to content",
    "Red Sea · Réserver une table": "Red Sea · Book a table",
    "Accueil": "Home",
    "Ouvrir le menu": "Open the menu",
    "Fermer le menu": "Close the menu",
    "Navigation principale": "Main navigation",
    "La maison": "The restaurant",
    "La carte": "Menu",
    "Mes réservations": "My bookings",
    "Administration": "Administration",
    "Connexion": "Log in",
    "Se déconnecter": "Log out",
    "Réserver": "Book",
    "Mon compte": "My account",
    "Langue": "Language",
    "Fruits de mer et poissons, midi et soir.": "Seafood and fish, lunch and dinner.",
    "Nous trouver": "Find us",
    "Horaires": "Opening hours",
    "Tous les jours": "Every day",
    "Djibouti-ville": "Djibouti City",
    // accueil
    "Fruits de mer et poissons, sur réservation": "Seafood and fish, by reservation",
    "Votre table, dressée pour ce soir": "Your table, set for tonight",
    "Choisissez l'heure, puis votre place dans la salle. La table vous est gardée deux heures, le temps d'un vrai dîner.": "Choose the time, then your seat in the dining room. Your table is kept for two hours, time for a real dinner.",
    "Réserver une table": "Book a table",
    "Découvrir la carte": "See the menu",
    "La mer, servie sans hâte": "The sea, served without hurry",
    "Red Sea, c'est la mer dans l'assiette : crabe, crevettes, langoustes, poissons grillés et moukbassa, cuisinés avec des produits frais du jour, à petits prix.": "Red Sea brings the sea to your plate: crab, shrimp, lobster, grilled fish and moukbassa, cooked with fresh produce of the day, at small prices.",
    "La salle est petite et chaque table est placée pour qu'on s'y entende parler. C'est pour cela que nous vous laissons la choisir.": "The dining room is small and every table is placed so you can hear each other talk. That is why we let you choose yours.",
    "Service midi et soir, tous les jours": "Lunch and dinner service, every day",
    "Votre table vous est gardée, sans second service pressé": "Your table is kept for you, with no rushed second sitting",
    "Au plus par réservation, pour les grandes tablées": "At most per booking, for large parties",
    "La carte du chef": "The chef's menu",
    "Tous les plats à 1 500 FDJ maximum · Riz, frites ou salade au choix": "Every dish at 1,500 FDJ or less · Rice, fries or salad on the side",
    // carte
    "Entrées": "Starters",
    "Soupe de poisson": "Fish soup",
    "Bouillon de la mer Rouge, citron et épices douces": "Red Sea broth, lemon and mild spices",
    "Salade de crevettes": "Shrimp salad",
    "Crevettes, avocat, tomate et citron vert": "Shrimp, avocado, tomato and lime",
    "Beignets de calamars": "Fried calamari",
    "Croustillants, sauce citronnée": "Crispy, with lemon sauce",
    "Crabe et crevettes": "Crab and shrimp",
    "Crabe sauté": "Sautéed crab",
    "Crabe frais, ail, gingembre et piment doux": "Fresh crab, garlic, ginger and mild chilli",
    "Crevettes grillées": "Grilled shrimp",
    "Marinées à l'ail et au citron, riz ou frites": "Marinated in garlic and lemon, with rice or fries",
    "Moukbassa": "Moukbassa",
    "La spécialité de la maison, servie chaude": "The house speciality, served hot",
    "Poissons": "Fish",
    "Poisson grillé du jour": "Grilled fish of the day",
    "Pêche du matin, citron vert et riz": "Caught this morning, with lime and rice",
    "Poisson frit": "Fried fish",
    "Croustillant, sauce tomate pimentée et salade": "Crispy, spicy tomato sauce and salad",
    "Brochettes de poisson": "Fish skewers",
    "Poivrons, oignons et sauce à l'ail": "Peppers, onions and garlic sauce",
    "Douceurs et boissons": "Desserts and drinks",
    "Salade de fruits frais": "Fresh fruit salad",
    "Mangue, banane, papaye et citron vert": "Mango, banana, papaya and lime",
    "Jus de mangue": "Mango juice",
    "Pressé à la minute": "Freshly squeezed",
    "Thé à la menthe": "Mint tea",
    "Chaud et sucré, servi en théière": "Hot and sweet, served in a teapot",
    // carton de réservation
    "Réservation": "Booking",
    "Date": "Date",
    "Heure": "Time",
    "Convives": "Guests",
    "Durée": "Duration",
    "Confirmée": "Confirmed",
    "Bonne soirée": "Enjoy your evening",
    "À confirmer": "To be confirmed",
    // réservation
    "Choisissez votre table": "Choose your table",
    "Indiquez la date, le nombre de convives et l'heure. La salle se met à jour, il ne reste qu'à choisir votre place.": "Enter the date, the number of guests and the time. The dining room updates, and you only have to pick your seat.",
    "Un convive de moins": "One guest less",
    "Un convive de plus": "One guest more",
    "Type de table": "Table type",
    "Toutes les tables": "All tables",
    "Tables VIP": "VIP tables",
    "Tables standard": "Standard tables",
    "Midi": "Lunch",
    "Soir": "Dinner",
    "Plus aucun créneau aujourd'hui. Choisissez une autre date.": "No time slot left today. Choose another date.",
    "La salle": "The dining room",
    "Légende": "Legend",
    "Libre": "Free",
    "Votre table": "Your table",
    "Réservée": "Booked",
    "Trop petite": "Too small",
    "Hors service": "Out of service",
    "Autre type": "Other type",
    "Plan de la salle": "Floor plan",
    "Choisissez une date et une heure pour voir les tables disponibles.": "Choose a date and a time to see the available tables.",
    "Ce créneau est déjà passé. Choisissez une heure à venir.": "This time slot has passed. Choose a later time.",
    "Chargement de la salle…": "Loading the dining room…",
    "Aucune table n'est configurée pour le moment.": "No table has been set up yet.",
    "Le serveur ne répond pas. Vérifiez qu'il est lancé, puis réessayez.": "The server does not answer. Check that it is running, then try again.",
    "Connectez-vous pour voir les tables disponibles et réserver.": "Log in to see the available tables and book.",
    "Se connecter": "Log in",
    "Réessayer": "Try again",
    "Choisissez une table libre dans la salle. Les tables trop petites pour votre groupe sont grisées.": "Choose a free table in the dining room. Tables too small for your group are greyed out.",
    "Voir mes réservations": "See my bookings",
    "Réserver une autre table": "Book another table",
    "Confirmer la réservation": "Confirm the booking",
    "Se connecter pour réserver": "Log in to book",
    "Connectez-vous pour confirmer, votre table reste sélectionnée": "Log in to confirm; your table stays selected",
    // connexion
    "Votre compte": "Your account",
    "Heureux de vous revoir": "Welcome back",
    "Créer votre compte": "Create your account",
    "Connectez-vous pour confirmer votre table et retrouver vos réservations.": "Log in to confirm your table and find your bookings.",
    "Un compte suffit pour réserver, suivre et annuler vos tables.": "One account is all you need to book, follow and cancel your tables.",
    "Confirmation immédiate de votre table": "Instant confirmation of your table",
    "Vos réservations à venir au même endroit": "All your upcoming bookings in one place",
    "Annulation en un geste, à tout moment": "Cancel in one click, at any time",
    "Mode": "Mode",
    "Créer un compte": "Create an account",
    "Créer mon compte": "Create my account",
    "Nom complet": "Full name",
    "Email": "Email",
    "Mot de passe": "Password",
    "Afficher le mot de passe": "Show the password",
    "Masquer le mot de passe": "Hide the password",
    "Saisissez une adresse email valide, par exemple nom@domaine.fr.": "Enter a valid email address, for example name@domain.com.",
    "Saisissez votre mot de passe.": "Enter your password.",
    "Saisissez votre nom.": "Enter your name.",
    "Réponse inattendue du serveur.": "Unexpected answer from the server.",
    "Compte créé, bienvenue": "Account created, welcome",
    "Vous êtes connecté": "You are logged in",
    "Vous êtes déconnecté": "You are logged out",
    "Email ou mot de passe incorrect. Vérifiez l'email et le mot de passe (majuscules, espaces).": "Wrong email or password. Check the email and the password (capital letters, spaces).",
    "Connectez-vous pour accéder à cette page.": "Log in to open this page.",
    "Cette page est réservée aux administrateurs.": "This page is for administrators only.",
    // mes réservations
    "Votre carnet": "Your bookings",
    "Vos tables à venir et passées. Vous pouvez annuler une réservation à tout moment.": "Your upcoming and past tables. You can cancel a booking at any time.",
    "Nouvelle réservation": "New booking",
    "Annulée": "Cancelled",
    "Passée": "Past",
    "Annuler": "Cancel",
    "Chargement de vos réservations…": "Loading your bookings…",
    "Aucune réservation pour l'instant": "No booking yet",
    "Choisissez une date et votre place dans la salle, la réservation apparaîtra ici.": "Choose a date and your seat in the dining room; the booking will appear here.",
    "À venir": "Upcoming",
    "Aucune table à venir.": "No upcoming table.",
    "Passées et annulées": "Past and cancelled",
    "Impossible d'afficher vos réservations": "Your bookings cannot be shown",
    "Annuler cette réservation": "Cancel this booking",
    "La table sera libérée pour d'autres clients. Cette action ne peut pas être annulée.": "The table will be released for other guests. This cannot be undone.",
    "Annuler la réservation": "Cancel the booking",
    "Réservation annulée": "Booking cancelled",
    "Retour": "Back",
    "Confirmer": "Confirm",
    // administration
    "Tableau de service": "Service board",
    "Les tables de la salle, les comptes clients et toutes les réservations.": "The tables of the dining room, the customer accounts and all bookings.",
    "Sections": "Sections",
    "Tables": "Tables",
    "Réservations": "Bookings",
    "Comptes": "Accounts",
    "Nombre de tables": "Number of tables",
    "Couverts par table": "Seats per table",
    "Statut": "Status",
    "Standard": "Standard",
    "VIP": "VIP",
    "Ajouter les tables": "Add the tables",
    "Toutes": "All",
    "Confirmées": "Confirmed",
    "Annulées": "Cancelled",
    "Rechercher": "Search",
    "Filtrer": "Filter",
    "Email ou numéro de table": "Email or table number",
    "Rechercher une réservation": "Search a booking",
    "Chargement…": "Loading…",
    "Réservations aujourd'hui": "Bookings today",
    "Tables en service": "Tables in service",
    "Réservations confirmées": "Confirmed bookings",
    "Comptes clients": "Customer accounts",
    "Aucune table": "No table",
    "Ajoutez votre première table avec le formulaire ci-dessus.": "Add your first table with the form above.",
    "En service": "In service",
    "Couverts": "Seats",
    "Enregistrer": "Save",
    "Remettre en service": "Put back in service",
    "Mettre hors service": "Put out of service",
    "Aucun compte.": "No account.",
    "(vous)": "(you)",
    "Admin": "Admin",
    "User": "User",
    "Suspendu": "Suspended",
    "Actif": "Active",
    "Réactiver": "Reactivate",
    "Suspendre": "Suspend",
    "Aucune réservation ne correspond.": "No booking matches.",
    "La table sera libérée. Cette action ne peut pas être annulée.": "The table will be released. This cannot be undone.",
    "Indiquez un nombre de tables entre 1 et 100.": "Enter a number of tables between 1 and 100.",
    "Indiquez un nombre de couverts entre 1 et 30.": "Enter a number of seats between 1 and 30.",
    "Elle n'apparaîtra plus comme disponible pour les clients, jusqu'à ce que vous la remettiez en service.": "It will no longer appear as available to customers until you put it back in service.",
    "Suspendre ce compte": "Suspend this account",
    "Compte réactivé": "Account reactivated",
    "Compte suspendu": "Account suspended",
    "Compte promu administrateur": "Account promoted to administrator",
    "Compte repassé en utilisateur": "Account set back to user",
    // erreurs
    "Impossible de joindre le serveur. Vérifiez qu'il est lancé, puis réessayez.": "The server cannot be reached. Check that it is running, then try again.",
    "Vous n'êtes pas connecté, ou votre session a expiré. Reconnectez-vous.": "You are not logged in, or your session has expired. Please log in again.",
    "Vous n'êtes pas autorisé à faire cette action.": "You are not allowed to do this.",
    "Élément introuvable. Il a peut-être été supprimé.": "Item not found. It may have been deleted.",
    "Ce serveur ne répond pas comme votre API. Ouvrez le site par http://127.0.0.1:8000/app/.": "This server does not answer like your API. Open the site at http://127.0.0.1:8000/app/.",
    "Informations invalides. Vérifiez les champs et réessayez.": "Invalid information. Check the fields and try again.",
    "Le serveur a rencontré une erreur. La base de données peut mettre quelques secondes à se réveiller, réessayez.": "The server ran into an error. The database can take a few seconds to wake up; please try again.",
    "Une erreur est survenue. Réessayez.": "Something went wrong. Please try again.",
    "Le serveur répond lentement. Réessayez dans quelques secondes.": "The server is slow to answer. Try again in a few seconds.",
    "Le serveur ne répond pas pour le moment. Réessayez dans quelques secondes.": "The server is not answering right now. Try again in a few seconds.",
    "La base de données n'est pas configurée sur le serveur (variable DATABASE_URL). Ouvrez /health pour le détail.": "The database is not configured on the server (DATABASE_URL variable). Open /health for details.",
    "Un compte existe déjà avec cet email.": "An account already exists with this email.",
    "Email ou mot de passe incorrect.": "Wrong email or password.",
    "Ce compte est suspendu.": "This account is suspended.",
    "La date et l'heure doivent être à venir.": "The date and time must be in the future.",
    "Cette table n'existe pas ou est hors service.": "This table does not exist or is out of service.",
    "Cette table vient d'être réservée sur ce créneau. Choisissez-en une autre.": "This table has just been booked for this time slot. Choose another one.",
    "Une table porte déjà ce numéro.": "A table already has this number.",
    "Une table doit avoir au moins 1 couvert.": "A table must have at least 1 seat.",
    "Vous ne pouvez pas modifier votre propre compte.": "You cannot change your own account.",
    "Vous ne pouvez pas modifier votre propre rôle.": "You cannot change your own role.",
    "Le nombre de tables doit être compris entre 1 et 100.": "The number of tables must be between 1 and 100.",
    "Compte introuvable.": "Account not found.",
    "Réservation introuvable.": "Booking not found.",
    "Cette réservation n'est pas la vôtre.": "This booking is not yours.",
    "Session expirée, reconnectez-vous.": "Session expired, please log in again.",
    "Réservé aux administrateurs.": "Administrators only.",
    "Une erreur est survenue dans le site": "An error occurred on the site",
    "Le site ne peut pas démarrer": "The site cannot start",
    "Le site est ouvert en double-cliquant sur le fichier. Utilisez http://127.0.0.1:8000/app/ à la place.": "The site was opened by double-clicking the file. Use http://127.0.0.1:8000/app/ instead.",
    "Français": "Français", "Langue / Language": "Language"
  };

  // ---------- phrases avec des nombres ou des noms
  const P = [
    [/^(\d+) couverts? attendus?$/, m => `${m[1]} guest${m[1] > 1 ? "s" : ""} expected`],
    [/^(\d+) places?$/, m => `${m[1]} seat${m[1] > 1 ? "s" : ""}`],
    [/^(\d+) annulées? au total$/, m => `${m[1]} cancelled in total`],
    [/^(\d+) suspendus?$/, m => `${m[1]} suspended`],
    [/^(\d+) tables? ajoutées? \((VIP|standard)\), (\d+) couverts? chacune$/, m => `${m[1]} table${m[1] > 1 ? "s" : ""} added (${m[2]}), ${m[3]} seat${m[3] > 1 ? "s" : ""} each`],
    [/^Mettre la table (\d+) hors service$/, m => `Put table ${m[1]} out of service`],
    [/^Table (\d+) remise en service$/, m => `Table ${m[1]} back in service`],
    [/^Table (\d+) mise hors service$/, m => `Table ${m[1]} out of service`],
    [/^Table (\S+) réservée pour (\d\d:\d\d)$/, m => `Table ${m[1]} booked for ${m[2]}`],
    [/^(.+) ne pourra plus se connecter ni réserver\. Vous pourrez le réactiver à tout moment\.$/, m => `${m[1]} will no longer be able to log in or book. You can reactivate the account at any time.`],
    [/^Rôle de (.+)$/, m => `Role of ${m[1]}`],
    [/^Cette table accueille (\d+) personnes au maximum\.$/, m => `This table seats ${m[1]} people at most.`],
    [/^Connexion au serveur (.+)…$/, m => `Connecting to the server ${m[1]}…`],
    [/^Serveur connecté \((.+)\)$/, m => `Server connected (${m[1]})`],
    [/^(\S+) répond, mais ce n'est pas votre API\. Ouvrez le site par (\S+) avec le serveur lancé\.$/, m => `${m[1]} answers, but it is not your API. Open the site at ${m[2]} with the server running.`],
    [/^Impossible de joindre (\S+)\. Le serveur est arrêté, ou main\.py n'autorise pas cette page \(CORS\)\. Ouvrez plutôt (\S+)$/, m => `${m[1]} cannot be reached. The server is stopped, or main.py does not allow this page (CORS). Open ${m[2]} instead`],
    [/^Impossible de joindre le serveur \((\S+)\)\. Il est arrêté, ou main\.py n'autorise pas cette page \(CORS\)\. Ouvrez plutôt (\S+)$/, m => `The server (${m[1]}) cannot be reached. It is stopped, or main.py does not allow this page (CORS). Open ${m[2]} instead`],
    [/^L'adresse (\S+) ne répond pas comme votre API\. Ouvrez le site par (\S+) avec le serveur lancé\.$/, m => `The address ${m[1]} does not answer like your API. Open the site at ${m[2]} with the server running.`],
    [/^(\d\d:\d\d), passé$/, m => `${m[1]}, past`]
  ];

  // ---------- mots isolés dans un texte composé (ex. « 4 couverts · VIP », « Dimanche 6 décembre à 20:00 »)
  const W = [
    [/(\d+) couverts?/g, (_, n) => `${n} seat${n > 1 ? "s" : ""}`],
    [/(\d+) convives?/g, (_, n) => `${n} guest${n > 1 ? "s" : ""}`],
    [/(\d+) tables? libres?/g, (_, n) => `${n} free table${n > 1 ? "s" : ""}`],
    [/(\d+) places?/g, (_, n) => `${n} seat${n > 1 ? "s" : ""}`],
    [/(\d+) heures?/g, (_, n) => `${n} hour${n > 1 ? "s" : ""}`],
    [/ à (\d{1,2}:\d{2})/g, (_, t) => ` at ${t}`],
    [/ en salle$/g, () => " in the dining room"],
    [/\bLibre\b/g, () => "Free"], [/\bRéservée\b/g, () => "Booked"], [/\bHors service\b/g, () => "Out of service"],
    [/\bTrop petite\b/g, () => "Too small"], [/\bAutre type\b/g, () => "Other type"], [/\bVotre table\b/g, () => "Your table"]
  ];

  const norm = s => s.replace(/\s+/g, " ").trim();
  function tr(src) {
    const s = norm(src);
    if (!s) return src;
    let out = D[s];
    if (out == null) for (const [re, f] of P) { const m = s.match(re); if (m) { out = f(m); break; } }
    if (out == null) {
      let t = s;
      for (const [re, f] of W) t = t.replace(re, f);
      if (t === s) return src;
      out = t;
    }
    const lead = src.match(/^\s*/)[0], trail = src.match(/\s*$/)[0];
    return lead + out + trail;
  }
  window.tr = s => (lang === "en" ? tr(s) : s);

  // boutons drapeaux FR / EN de l'en-tête
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-lang]");
    if (b && b.dataset.lang !== lang) setLang(b.dataset.lang);
  });
  const markLang = () => document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  new MutationObserver(markLang).observe(document.documentElement, { childList: true, subtree: true });

  if (lang !== "en") return;

  const ATTRS = ["aria-label", "placeholder", "title", "alt"];
  const skip = el => el && el.closest && el.closest("script,style,[data-no-i18n]");
  function walk(root) {
    if (root.nodeType === 3) { if (!skip(root.parentElement)) { const t = tr(root.nodeValue); if (t !== root.nodeValue) root.nodeValue = t; } return; }
    if (root.nodeType !== 1 || skip(root)) return;
    for (const a of ATTRS) if (root.hasAttribute(a)) { const v = root.getAttribute(a), t = tr(v); if (t !== v) root.setAttribute(a, t); }
    for (const c of root.childNodes) walk(c);
  }
  const fixTitle = () => { const t = tr(document.title); if (t !== document.title) document.title = t; };
  const obs = new MutationObserver(list => {
    for (const m of list) {
      if (m.type === "characterData") walk(m.target);
      else if (m.type === "attributes") walk(m.target);
      else m.addedNodes.forEach(walk);
    }
    fixTitle();
  });
  const start = () => {
    walk(document.body); fixTitle();
    obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  };
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
