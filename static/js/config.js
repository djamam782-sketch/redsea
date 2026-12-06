/* =========================================================
   Configuration
   Les infos du restaurant ci-dessous sont des exemples : remplacez-les.
   Les noms de champs et de routes sont ceux de votre API.
   ========================================================= */
const CONFIG = {
  defaultApi: "http://127.0.0.1:8000",
  slotStart: "11:00",
  slotEnd: "22:30",
  slotStepMinutes: 30,
  eveningFrom: "17:00",
  holdMinutes: 120,
  maxParty: 20,
  restaurant: {
    name: "Red Sea",
    city: "Djibouti-ville",
    address: "Plateau du Serpent, Djibouti",
    phone: "+253 21 35 00 00",
    openDays: "Tous les jours"
  },
  currency: "FDJ",
  menu: [
    { title: "Entrées", dishes: [
      { name: "Soupe de poisson", desc: "Bouillon de la mer Rouge, citron et épices douces", price: 700 },
      { name: "Salade de crevettes", desc: "Crevettes, avocat, tomate et citron vert", price: 1000 },
      { name: "Beignets de calamars", desc: "Croustillants, sauce citronnée", price: 800 }
    ]},
    { title: "Crabe et crevettes", dishes: [
      { name: "Crabe sauté", desc: "Crabe frais, ail, gingembre et piment doux", price: 1500 },
      { name: "Crevettes grillées", desc: "Marinées à l'ail et au citron, riz ou frites", price: 1300 },
      { name: "Moukbassa", desc: "La spécialité de la maison, servie chaude", price: 1200 }
    ]},
    { title: "Poissons", dishes: [
      { name: "Poisson grillé du jour", desc: "Pêche du matin, citron vert et riz", price: 1400 },
      { name: "Poisson frit", desc: "Croustillant, sauce tomate pimentée et salade", price: 1100 },
      { name: "Brochettes de poisson", desc: "Poivrons, oignons et sauce à l'ail", price: 1200 }
    ]},
    { title: "Douceurs et boissons", dishes: [
      { name: "Salade de fruits frais", desc: "Mangue, banane, papaye et citron vert", price: 500 },
      { name: "Jus de mangue", desc: "Pressé à la minute", price: 400 },
      { name: "Thé à la menthe", desc: "Chaud et sucré, servi en théière", price: 300 }
    ]}
  ]
};

const ENDPOINTS = {
  login:            "/auth/login",
  register:         "/auth/register",
  tables:           "/tables",
  reservations:     "/reservations",
  myReservations:   "/reservations/me",
  cancel:           id => `/reservations/${id}/cancel`,
  adminReservations:"/admin/reservations",
  adminUsers:       "/admin/users",
  adminUser:        id => `/admin/users/${id}`,
  adminUserRole:    id => `/admin/users/${id}/role`,
  adminTablesBulk:  "/admin/tables/bulk",
  adminTables:      "/admin/tables",
  adminTable:       id => `/admin/tables/${id}`
};

const ERROR_MESSAGES = {
  0:   "Impossible de joindre le serveur. Vérifiez qu'il est lancé, puis réessayez.",
  401: "Vous n'êtes pas connecté, ou votre session a expiré. Reconnectez-vous.",
  403: "Vous n'êtes pas autorisé à faire cette action.",
  404: "Élément introuvable. Il a peut-être été supprimé.",
  405: "Ce serveur ne répond pas comme votre API. Ouvrez le site par http://127.0.0.1:8000/app/.",
  422: "Informations invalides. Vérifiez les champs et réessayez.",
  500: "Le serveur a rencontré une erreur. La base de données peut mettre quelques secondes à se réveiller, réessayez.",
  502: "Le serveur ne répond pas pour le moment. Réessayez dans quelques secondes.",
  503: "La base de données n'est pas configurée sur le serveur (variable DATABASE_URL). Ouvrez /health pour le détail.",
  504: "Le serveur répond lentement. Réessayez dans quelques secondes."
};
