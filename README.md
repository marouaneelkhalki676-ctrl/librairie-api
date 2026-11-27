# LivresGourmands.net

Projet **420-WA6-AG – Programmation Web avancée (Automne 2026)**  
Binôme : **Marouane Elkhalki** & **Hatim Byad**  
Enseignante : Kahina Tamazouzt — Institut Grasset

Site e-commerce de livres culinaires : API REST (Node.js / Express / MySQL) + front-end React (Vite + Bootstrap).

---

## Structure du dépôt

```
backend/          API Express + images (/image) + .env.example
frontend/         Application React (Vite) — Étape 03
sql/              schema.sql (DDL + données de démo)
docs/             dictionnaire_donnees.md · liens_livrables.txt · dossier de conception PDF
```

---

## Prérequis

- Node.js ≥ 18
- MySQL via **XAMPP** (port **3307** sur notre machine)
- npm

---

## Installation Back-end

```bash
cd backend
npm install
cp .env.example .env    # puis vérifier DB_PORT=3307 si XAMPP custom
npm run db:init         # recrée la base librairie + données de démo
npm start               # http://localhost:3000/api
```

Images des couvertures : `http://localhost:3000/image/provence.jpg`  
Santé API : `GET http://localhost:3000/api/health`

### Variables `.env`

| Variable | Description | Défaut |
|---|---|---|
| `PORT` | Port HTTP | 3000 |
| `DB_HOST` / `DB_PORT` / `DB_USER` / `DB_PASSWORD` / `DB_NAME` | MySQL | localhost, **3307**, root, vide, librairie |
| `JWT_SECRET` | Clé JWT | — |
| `JWT_EXPIRES_IN` | Durée du token | 2h |
| `BCRYPT_ROUNDS` | Coût bcrypt (`bcryptjs`) | 10 |
| `PANIER_EXPIRATION_JOURS` | Expiration paniers inactifs | 7 |

### Comptes de test (mot de passe : `Password123!`)

| Email | Rôle |
|---|---|
| admin@librairie.test | administrateur |
| gestionnaire@librairie.test | gestionnaire |
| editeur@librairie.test | editeur |
| alice@librairie.test | client |
| bob@librairie.test | client (panier + liste cadeaux `a1b2c3d4e5f6`) |

---

## Installation Front-end

```bash
cd frontend
npm install
npm run dev             # http://localhost:5173
npm run build           # build de production
```

---

## Endpoints principaux

Authentification : `Authorization: Bearer <token>`  
Réponse succès : `{ "success": true, "data": ... }`

| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/api/auth/register` · `/login` | public | Inscription / connexion JWT + **bcrypt** |
| GET | `/api/ouvrages` | public | Catalogue (épuisés inclus, flag `epuise`) |
| GET/PUT/DELETE | `/api/ouvrages/:id` | public / staff | Détail / modification / suppression |
| GET | `/api/panier` | client | Panier actif |
| PUT/DELETE | `/api/panier/items/:id` | client | Quantité / suppression |
| POST | `/api/commandes` | client | Valider le panier |
| GET | `/api/commandes` | client / staff | Historique ou **toutes** (admin) |
| PUT | `/api/commandes/:id` · `/:id/status` | gestionnaire | Changer le statut |
| GET | `/api/listes/:code` | public | Liste de cadeaux (ami) |

Middleware de rôles : `verifierRole` (alias de `requireRoles`).

Filtres ouvrages : `q`, `categorie_id`, `tri` (`recent`, `prix_asc`, `prix_desc`, `titre`, `popularite`, `avis`), `masquer_epuises`.

---

## Corrections Étape 02 prises en compte

- Cardinalités ERD corrigées (catégorie, panier_items, **payments 0..1**, liste_items)
- Contrainte `UNIQUE(commande_id)` sur `payments`
- Authentification avec **bcryptjs** (hash à l’inscription + comparaison au login)
- Colonne `image_url` + dossier `backend/image/` servi en static
- Dictionnaire de données mis à jour (`docs/dictionnaire_donnees.md`)

---

## Livrables Étape 03

Voir `docs/liens_livrables.txt` (GitHub, Figma, Prototype) et le ZIP Léa.
