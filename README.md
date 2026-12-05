# Red Sea – Réservation de restaurant

Application web de réservation de tables.

- **Backend** : Python, FastAPI, SQLAlchemy
- **Base de données** : PostgreSQL hébergée sur Neon
- **Site web** : HTML, CSS et JavaScript, **découpés en plusieurs fichiers** (dossier `static/`)

## 1. Structure du projet

```
Restaurant-Reservation/
├── main.py                  point d'entrée : crée l'API et sert le site
├── database.py              connexion à Neon (SQLAlchemy)
├── models.py                les tables : User, RestaurantTable, Reservation
├── create_tables.py         crée les tables dans Neon (à lancer une fois)
│
├── auth_router.py           routes /auth/register, /auth/login, /auth/me
├── auth_service.py          logique : mot de passe (bcrypt), jeton JWT
├── reservation_router.py    routes /tables, /reservations
├── reservation_service.py    logique : disponibilité, réservation, annulation
├── admin_router.py          routes /admin/... (réservé aux administrateurs)
├── admin_service.py         logique : utilisateurs, tables
├── reset_password.py        outil : vérifier / réinitialiser un mot de passe
│
├── requirements.txt         bibliothèques Python à installer
├── .env.example             modèle du fichier .env (à copier, voir §2)
│
└── static/                  LE SITE WEB
    ├── index.html           page principale : liens vers les CSS, emplacements des parties
    ├── components/          le HTML, un fichier par partie de la page
    │   header · hero · about · menu · booking · login
    │   my-reservations · admin · dialogs · footer
    ├── css/                 les styles, un fichier par partie
    │   tokens (couleurs, polices) · base · header · hero · carton · sections
    │   booking · auth · my-reservations · admin · dialog · footer
    │   views · responsive · background
    └── js/                  le code du site, un fichier par rôle
        config · helpers · icons · storage · ui · dates
        api · router · home · booking · my-reservations · auth · admin
        events · background · main · loader
```

Le backend suit le même principe : chaque domaine (authentification, réservations,
administration) a un **router** (les adresses web) et un **service** (la logique métier).

## 2. Installation et lancement

Prérequis : Python 3.11 ou plus récent et un compte gratuit sur neon.tech.

```bash
pip install -r requirements.txt
```

1. Copiez `.env.example` en `.env`, puis remplissez-le :
   - `DATABASE_URL` : la chaîne de connexion de votre base Neon
     (Neon → **Connect** → copier la chaîne `postgresql://...`)
   - `SECRET_KEY` : un long texte aléatoire de votre choix
2. Créez les tables dans Neon (une seule fois) :
   ```bash
   python create_tables.py
   ```
3. Lancez le serveur :
   ```bash
   python -m uvicorn main:app --reload
   ```
4. Ouvrez le site : <http://127.0.0.1:8000/app/>
   La documentation de l'API (test de chaque route) : <http://127.0.0.1:8000/docs>

Important : ouvrez toujours le site par l'adresse `http://127.0.0.1:8000/app/` avec le serveur
lancé. Un double-clic sur `index.html` ne marche pas, car la page charge ses parties
(`components/`) avec `fetch`, ce que le navigateur interdit pour les fichiers ouverts directement.

Le fichier `.env` contient des secrets : il ne doit jamais être envoyé ni publié.

## 3. Comment le site découpé fonctionne

1. `index.html` charge tous les fichiers CSS avec des balises `<link>`.
2. Il contient des emplacements `<div data-include="components/xxx.html">`.
3. `js/loader.js` remplace chaque emplacement par le contenu du fichier HTML indiqué,
   puis charge les fichiers JavaScript dans le bon ordre.
4. Si un fichier manque, la page affiche un message rouge qui dit lequel.

## 4. Où modifier quoi

| Je veux changer… | Fichier |
|---|---|
| Nom, adresse, téléphone du restaurant, plats du menu, horaires des créneaux | `static/js/config.js` |
| Couleurs et polices | `static/css/tokens.css` |
| Le menu de navigation | `static/components/header.html` |
| Le texte d'accueil | `static/components/hero.html`, `about.html` |
| Le formulaire de réservation et le plan de salle | `components/booking.html`, `css/booking.css`, `js/booking.js` |
| La connexion / l'inscription | `components/login.html`, `js/auth.js` |
| Le tableau d'administration | `components/admin.html`, `js/admin.js` |
| Les appels à l'API | `static/js/api.js` |
| Les règles de réservation (durée, chevauchement…) | `reservation_service.py` |
| Les tables de la base | `models.py` (puis relancer `create_tables.py`) |

Pour ajouter une partie à la page : créez un fichier dans `static/components/`, puis ajoutez
la ligne `<div data-include="components/votre-fichier.html"></div>` dans `static/index.html`.

## 5. Routes de l'API

| Méthode | Adresse | Rôle |
|---|---|---|
| POST | `/auth/register` | créer un compte |
| POST | `/auth/login` | se connecter (renvoie un jeton) |
| GET | `/auth/me` | mon profil |
| GET | `/tables?date_time=` | toutes les tables, libres ou réservées |
| GET | `/tables/available?date_time=&party_size=` | tables libres pour un créneau |
| POST | `/reservations` | réserver une table |
| GET | `/reservations/me` | mes réservations |
| PUT | `/reservations/{id}/cancel` | annuler une réservation |
| GET | `/admin/reservations` | toutes les réservations (admin) |
| GET / PUT | `/admin/users`, `/admin/users/{id}` | gérer les utilisateurs (admin) |
| POST / PUT | `/admin/tables`, `/admin/tables/{id}` | gérer les tables (admin) |

Les routes protégées demandent l'en-tête `Authorization: Bearer <jeton>`.

## 6. Base de données

Trois tables :
- `users` : id, name, email (unique), password_hash, role (USER ou ADMIN), status
- `tables` : id, number (unique), capacity, status, is_vip
- `reservations` : id, user_id → users, table_id → tables, date_time, party_size, status

Les mots de passe ne sont jamais stockés en clair (hachage bcrypt).
