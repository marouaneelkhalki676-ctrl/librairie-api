# Dictionnaire des données — LivresGourmands.net

Base **librairie** (MySQL 8, InnoDB, utf8mb4). Contraintes `CHECK` : MySQL ≥ 8.0.16.  
Mots de passe stockés uniquement sous forme de **hash bcrypt** (`bcryptjs`).

## Cardinalités (corrigées Étape 02)

| Relation | Cardinalité |
|---|---|
| categories → ouvrages | **1 —— 0..N** |
| panier → panier_items | **1 —— 0..N** |
| commandes → payments | **1 —— 0..1** (`UNIQUE(commande_id)`) |
| listes_cadeaux → liste_items | **1 —— 0..N** |

---

## 1. users
| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| id | INT | PK, AUTO_INCREMENT | Identifiant |
| nom | VARCHAR(100) | NOT NULL | Nom affiché |
| email | VARCHAR(255) | NOT NULL, UNIQUE | Identifiant de connexion |
| password_hash | VARCHAR(255) | NOT NULL | Hash **bcrypt** (jamais le mot de passe en clair) |
| role | ENUM | NOT NULL, défaut `client` | client / editeur / gestionnaire / administrateur |
| actif | BOOLEAN | NOT NULL, défaut TRUE | Désactivation logique |
| created_at, updated_at | TIMESTAMP | NOT NULL | Horodatages |

## 2. categories
| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| id | INT | PK | |
| nom | VARCHAR(100) | NOT NULL, UNIQUE | Ex. Cuisine française, Pâtisserie… |
| description | TEXT | NULL | |

## 3. ouvrages
| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| id | INT | PK | |
| titre, auteur | VARCHAR(255) | NOT NULL | Indexés pour la recherche |
| isbn | VARCHAR(20) | NOT NULL, UNIQUE | |
| description | TEXT | NULL | |
| prix | DECIMAL(10,2) | NOT NULL, CHECK ≥ 0 | |
| stock | INT | NOT NULL, défaut 0, CHECK ≥ 0 | `0` = épuisé (visible côté front) |
| image_url | VARCHAR(255) | NULL | Chemin public, ex. `/image/provence.jpg` |
| categorie_id | INT | FK → categories.id, ON DELETE SET NULL | Relation 1 — 0..N |
| created_at, updated_at | TIMESTAMP | NOT NULL | |

## 4. panier
| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| id | INT | PK | |
| client_id | INT | NOT NULL, FK → users.id, CASCADE | |
| actif | BOOLEAN | NOT NULL, défaut TRUE | FALSE après validation de commande |
| created_at, updated_at | TIMESTAMP | NOT NULL | `updated_at` sert à l’expiration |

## 5. panier_items
| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| id | INT | PK | |
| panier_id | INT | NOT NULL, FK → panier.id, CASCADE | Panier **1 —— 0..N** items |
| ouvrage_id | INT | NOT NULL, FK → ouvrages.id, CASCADE | |
| quantite | INT | NOT NULL, CHECK > 0 | |
| prix_unitaire | DECIMAL(10,2) | NOT NULL | Prix indicatif à l’ajout |

Contrainte : `UNIQUE (panier_id, ouvrage_id)`.

## 6. commandes
| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| id | INT | PK | |
| client_id | INT | NOT NULL, FK → users.id, RESTRICT | |
| date | DATETIME | NOT NULL, défaut NOW | |
| total | DECIMAL(10,2) | NOT NULL, CHECK ≥ 0 | |
| statut | ENUM | NOT NULL | en_cours / payee / annulee / expediee |
| adresse_livraison | TEXT | NOT NULL | |
| mode_livraison, mode_paiement | VARCHAR(50) | NOT NULL | |
| payment_provider_id | VARCHAR(100) | NULL | Référence simulation |
| created_at, updated_at | TIMESTAMP | NOT NULL | |

## 7. commande_items
| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| id | INT | PK | |
| commande_id | INT | NOT NULL, FK → commandes.id, CASCADE | |
| ouvrage_id | INT | NOT NULL, FK → ouvrages.id, RESTRICT | Empêche la suppression d’un ouvrage vendu |
| quantite | INT | NOT NULL, CHECK > 0 | |
| prix_unitaire | DECIMAL(10,2) | NOT NULL | Prix **figé** à l’achat |

## 8. listes_cadeaux
| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| id | INT | PK | |
| nom | VARCHAR(150) | NOT NULL | |
| proprietaire_id | INT | NOT NULL, FK → users.id, CASCADE | |
| code_partage | VARCHAR(32) | NOT NULL, UNIQUE | Code ami (12 car. hex) |
| date_creation | DATETIME | NOT NULL | |

## 9. liste_items
| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| id | INT | PK | |
| liste_id | INT | NOT NULL, FK → listes_cadeaux.id, CASCADE | Liste **1 —— 0..N** items |
| ouvrage_id | INT | NOT NULL, FK → ouvrages.id, CASCADE | |
| quantite_souhaitee | INT | NOT NULL, CHECK > 0 | |
| quantite_achetee | INT | NOT NULL, CHECK 0 ≤ x ≤ souhaitée | Suivi des achats d’amis |

## 10. avis
| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| id | INT | PK | |
| client_id | INT | NOT NULL, FK → users.id, CASCADE | |
| ouvrage_id | INT | NOT NULL, FK → ouvrages.id, CASCADE | |
| note | TINYINT | NOT NULL, CHECK 1..5 | |
| commentaire | TEXT | NULL | |
| date | DATETIME | NOT NULL | |

`UNIQUE (client_id, ouvrage_id)` — un avis par client et par ouvrage.

## 11. commentaires
| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| id | INT | PK | |
| client_id / ouvrage_id | INT | FK | |
| contenu | TEXT | NOT NULL | |
| valide / rejete | BOOLEAN | NOT NULL | Modération éditeur |
| date_soumission / date_validation | DATETIME | | |
| valide_par | INT | FK → users.id, SET NULL | Éditeur |

## 12. payments
| Colonne | Type | Contraintes | Description |
|---|---|---|---|
| id | INT | PK | |
| commande_id | INT | NOT NULL, **UNIQUE**, FK → commandes.id | Relation **1 —— 0..1** |
| provider | VARCHAR(50) | NOT NULL | `simulation` |
| provider_payment_id | VARCHAR(100) | NOT NULL | |
| statut | VARCHAR(30) | NOT NULL | reussi / rembourse |
| amount | DECIMAL(10,2) | NOT NULL | |
| created_at | TIMESTAMP | NOT NULL | |

Aucune donnée bancaire (numéro de carte, CVV…) n’est stockée.
