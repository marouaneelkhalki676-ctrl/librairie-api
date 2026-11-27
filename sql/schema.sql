-- ============================================================
--  LivresGourmands.net — Schéma MySQL 8 (DDL + données de démo)
--  420-WA6-AG — Étapes 02 / 03
--  Cardinalités corrigées :
--    categories (1) —— (0..N) ouvrages
--    panier (1) —— (0..N) panier_items
--    commandes (1) —— (0..1) payments
--    listes_cadeaux (1) —— (0..N) liste_items
-- ============================================================
CREATE DATABASE IF NOT EXISTS librairie
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE librairie;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS payments, commentaires, avis, liste_items, listes_cadeaux,
  commande_items, commandes, panier_items, panier, ouvrages, categories, users;
SET FOREIGN_KEY_CHECKS = 1;

-- 1. users
CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nom           VARCHAR(100)  NOT NULL,
  email         VARCHAR(255)  NOT NULL,
  password_hash VARCHAR(255)  NOT NULL, -- bcrypt (bcryptjs)
  role          ENUM('client','editeur','gestionnaire','administrateur') NOT NULL DEFAULT 'client',
  actif         BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_users_email UNIQUE (email),
  INDEX idx_users_role (role)
) ENGINE=InnoDB;

-- 2. categories
CREATE TABLE categories (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nom         VARCHAR(100) NOT NULL,
  description TEXT NULL,
  CONSTRAINT uq_categories_nom UNIQUE (nom)
) ENGINE=InnoDB;

-- 3. ouvrages (image_url pour les couvertures servies via /image)
CREATE TABLE ouvrages (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  titre        VARCHAR(255)  NOT NULL,
  auteur       VARCHAR(255)  NOT NULL,
  isbn         VARCHAR(20)   NOT NULL,
  description  TEXT NULL,
  prix         DECIMAL(10,2) NOT NULL,
  stock        INT           NOT NULL DEFAULT 0,
  image_url    VARCHAR(255)  NULL,
  categorie_id INT NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_ouvrages_isbn UNIQUE (isbn),
  CONSTRAINT ck_ouvrages_prix  CHECK (prix >= 0),
  CONSTRAINT ck_ouvrages_stock CHECK (stock >= 0),
  CONSTRAINT fk_ouvrages_categorie FOREIGN KEY (categorie_id) REFERENCES categories(id) ON DELETE SET NULL,
  INDEX idx_ouvrages_categorie (categorie_id),
  INDEX idx_ouvrages_stock (stock),
  INDEX idx_ouvrages_titre (titre),
  INDEX idx_ouvrages_auteur (auteur)
) ENGINE=InnoDB;

-- 4. panier (un seul panier actif par client, géré côté service)
CREATE TABLE panier (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  client_id  INT NOT NULL,
  actif      BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_panier_client FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_panier_client_actif (client_id, actif),
  INDEX idx_panier_expiration (actif, updated_at)
) ENGINE=InnoDB;

-- 5. panier_items — Panier (1) —— (0..N) panier_items
CREATE TABLE panier_items (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  panier_id     INT NOT NULL,
  ouvrage_id    INT NOT NULL,
  quantite      INT NOT NULL,
  prix_unitaire DECIMAL(10,2) NOT NULL,
  CONSTRAINT ck_panier_items_qte CHECK (quantite > 0),
  CONSTRAINT uq_panier_items UNIQUE (panier_id, ouvrage_id),
  CONSTRAINT fk_pi_panier  FOREIGN KEY (panier_id)  REFERENCES panier(id)   ON DELETE CASCADE,
  CONSTRAINT fk_pi_ouvrage FOREIGN KEY (ouvrage_id) REFERENCES ouvrages(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. commandes
CREATE TABLE commandes (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  client_id           INT NOT NULL,
  `date`              DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  total               DECIMAL(10,2) NOT NULL,
  statut              ENUM('en_cours','payee','annulee','expediee') NOT NULL DEFAULT 'en_cours',
  adresse_livraison   TEXT NOT NULL,
  mode_livraison      VARCHAR(50) NOT NULL,
  mode_paiement       VARCHAR(50) NOT NULL,
  payment_provider_id VARCHAR(100) NULL,
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT ck_commandes_total CHECK (total >= 0),
  CONSTRAINT fk_commandes_client FOREIGN KEY (client_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_commandes_client (client_id),
  INDEX idx_commandes_statut (statut)
) ENGINE=InnoDB;

-- 7. commande_items (prix figé au moment de l'achat)
CREATE TABLE commande_items (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  commande_id   INT NOT NULL,
  ouvrage_id    INT NOT NULL,
  quantite      INT NOT NULL,
  prix_unitaire DECIMAL(10,2) NOT NULL,
  CONSTRAINT ck_ci_qte CHECK (quantite > 0),
  CONSTRAINT uq_commande_items UNIQUE (commande_id, ouvrage_id),
  CONSTRAINT fk_ci_commande FOREIGN KEY (commande_id) REFERENCES commandes(id) ON DELETE CASCADE,
  CONSTRAINT fk_ci_ouvrage  FOREIGN KEY (ouvrage_id)  REFERENCES ouvrages(id)  ON DELETE RESTRICT,
  INDEX idx_ci_ouvrage (ouvrage_id)
) ENGINE=InnoDB;

-- 8. listes_cadeaux
CREATE TABLE listes_cadeaux (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  nom             VARCHAR(150) NOT NULL,
  proprietaire_id INT NOT NULL,
  code_partage    VARCHAR(32) NOT NULL,
  date_creation   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_listes_code UNIQUE (code_partage),
  CONSTRAINT fk_listes_proprio FOREIGN KEY (proprietaire_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_listes_proprio (proprietaire_id)
) ENGINE=InnoDB;

-- 9. liste_items — Listes_cadeaux (1) —— (0..N) liste_items
CREATE TABLE liste_items (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  liste_id          INT NOT NULL,
  ouvrage_id        INT NOT NULL,
  quantite_souhaitee INT NOT NULL DEFAULT 1,
  quantite_achetee   INT NOT NULL DEFAULT 0,
  CONSTRAINT ck_li_souhaitee CHECK (quantite_souhaitee > 0),
  CONSTRAINT ck_li_achetee   CHECK (quantite_achetee >= 0 AND quantite_achetee <= quantite_souhaitee),
  CONSTRAINT uq_liste_items UNIQUE (liste_id, ouvrage_id),
  CONSTRAINT fk_li_liste   FOREIGN KEY (liste_id)   REFERENCES listes_cadeaux(id) ON DELETE CASCADE,
  CONSTRAINT fk_li_ouvrage FOREIGN KEY (ouvrage_id) REFERENCES ouvrages(id)       ON DELETE CASCADE
) ENGINE=InnoDB;

-- 10. avis (un avis par client et par ouvrage)
CREATE TABLE avis (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  client_id   INT NOT NULL,
  ouvrage_id  INT NOT NULL,
  note        TINYINT NOT NULL,
  commentaire TEXT NULL,
  `date`      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT ck_avis_note CHECK (note BETWEEN 1 AND 5),
  CONSTRAINT uq_avis_client_ouvrage UNIQUE (client_id, ouvrage_id),
  CONSTRAINT fk_avis_client  FOREIGN KEY (client_id)  REFERENCES users(id)    ON DELETE CASCADE,
  CONSTRAINT fk_avis_ouvrage FOREIGN KEY (ouvrage_id) REFERENCES ouvrages(id) ON DELETE CASCADE,
  INDEX idx_avis_ouvrage (ouvrage_id)
) ENGINE=InnoDB;

-- 11. commentaires (modérés : valide=false à la soumission)
CREATE TABLE commentaires (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  client_id       INT NOT NULL,
  ouvrage_id      INT NOT NULL,
  contenu         TEXT NOT NULL,
  valide          BOOLEAN NOT NULL DEFAULT FALSE,
  rejete          BOOLEAN NOT NULL DEFAULT FALSE,
  date_soumission DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  date_validation DATETIME NULL,
  valide_par      INT NULL,
  CONSTRAINT fk_com_client  FOREIGN KEY (client_id)  REFERENCES users(id)    ON DELETE CASCADE,
  CONSTRAINT fk_com_ouvrage FOREIGN KEY (ouvrage_id) REFERENCES ouvrages(id) ON DELETE CASCADE,
  CONSTRAINT fk_com_valideur FOREIGN KEY (valide_par) REFERENCES users(id)   ON DELETE SET NULL,
  INDEX idx_com_ouvrage_valide (ouvrage_id, valide),
  INDEX idx_com_moderation (valide, rejete)
) ENGINE=InnoDB;

-- 12. payments — Commandes (1) —— (0..1) payments (UNIQUE commande_id)
CREATE TABLE payments (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  commande_id         INT NOT NULL,
  provider            VARCHAR(50)  NOT NULL,
  provider_payment_id VARCHAR(100) NOT NULL,
  statut              VARCHAR(30)  NOT NULL,
  amount              DECIMAL(10,2) NOT NULL,
  created_at          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_payments_commande UNIQUE (commande_id),
  CONSTRAINT fk_pay_commande FOREIGN KEY (commande_id) REFERENCES commandes(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- Données de démo (mot de passe de TOUS les comptes : Password123!)
-- Hash bcrypt généré avec bcryptjs (BCRYPT_ROUNDS=10)
-- ============================================================

INSERT INTO users (id, nom, email, password_hash, role) VALUES
 (1,'Admin Grasset','admin@librairie.test','$2b$10$.tyC3BmkfrPoFKbcplssU.mZMcnsBqDPcgUPyeKysRnMigkeNOs2O','administrateur'),
 (2,'Gaëlle Gestionnaire','gestionnaire@librairie.test','$2b$10$.tyC3BmkfrPoFKbcplssU.mZMcnsBqDPcgUPyeKysRnMigkeNOs2O','gestionnaire'),
 (3,'Eric Editeur','editeur@librairie.test','$2b$10$.tyC3BmkfrPoFKbcplssU.mZMcnsBqDPcgUPyeKysRnMigkeNOs2O','editeur'),
 (4,'Alice Client','alice@librairie.test','$2b$10$.tyC3BmkfrPoFKbcplssU.mZMcnsBqDPcgUPyeKysRnMigkeNOs2O','client'),
 (5,'Bob Client','bob@librairie.test','$2b$10$.tyC3BmkfrPoFKbcplssU.mZMcnsBqDPcgUPyeKysRnMigkeNOs2O','client');

INSERT INTO categories (id, nom, description) VALUES
 (1,'Cuisine française','Classiques et traditions culinaires de France'),
 (2,'Pâtisserie','Desserts, viennoiseries et techniques sucrées'),
 (3,'Cuisine du monde','Saveurs internationales et voyages gustatifs'),
 (4,'Healthy & végétarien','Alimentation saine, végétarienne et bien-être');

INSERT INTO ouvrages (id, titre, auteur, isbn, description, prix, stock, image_url, categorie_id) VALUES
 (1,'Saveurs de Provence','Camille Dubois','9782100001001','Herbes, olive et soleil : 80 recettes provençales.',24.90,12,'/image/provence.jpg',1),
 (2,'Le Grand Livre de la Pâtisserie','Sophie Martin','9782100001002','Techniques de base et recettes de pâtisserie française.',39.99,8,'/image/patisserie.jpg',2),
 (3,'Street Food du Monde','Marco Rivera','9782100001003','Du taco au bao : street food authentique à la maison.',29.50,15,'/image/streetfood.jpg',3),
 (4,'Cuisine végétarienne gourmande','Léa Bernard','9782100001004','Plats végétariens riches en goût, sans compromis.',22.00,20,'/image/vegetarien.jpg',4),
 (5,'Boulangerie artisanale','Jean Lefèvre','9782100001005','Pains, brioches et techniques de fournil.',34.90,6,'/image/boulangerie.jpg',2),
 (6,'Bistrot parisien','Antoine Rousseau','9782100001006','Classiques de bistrot revisités pour la maison.',27.80,10,'/image/bistrot.jpg',1),
 (7,'Asie en 30 minutes','Yuki Tanaka','9782100001007','Recettes rapides inspirées du Japon, de la Thaïlande et de la Corée.',21.50,14,'/image/asie.jpg',3),
 (8,'Smoothies & bowls energy','Nina Patel','9782100001008','Bol énergisants, smoothies et petits-déjeuners healthy.',18.90,0,'/image/smoothies.jpg',4);

-- Commande d'Alice (payée) : droit d'avis sur ouvrages 1 et 3
INSERT INTO commandes (id, client_id, total, statut, adresse_livraison, mode_livraison, mode_paiement, payment_provider_id)
 VALUES (1,4,54.40,'payee','123 rue Test, Montréal','standard','simulation','SIM-SEED-0001');
INSERT INTO commande_items (commande_id, ouvrage_id, quantite, prix_unitaire) VALUES
 (1,1,1,24.90),(1,3,1,29.50);
INSERT INTO payments (commande_id, provider, provider_payment_id, statut, amount)
 VALUES (1,'simulation','SIM-SEED-0001','reussi',54.40);

INSERT INTO avis (client_id, ouvrage_id, note, commentaire) VALUES
 (4,1,5,'Recettes claires et parfumées, un vrai voyage en Provence.');

INSERT INTO commentaires (client_id, ouvrage_id, contenu, valide, date_validation, valide_par) VALUES
 (4,1,'Belle édition, photos appétissantes.',TRUE,NOW(),3);
INSERT INTO commentaires (client_id, ouvrage_id, contenu) VALUES
 (4,3,'J''ai adoré les tacos — en attente de validation.');

INSERT INTO panier (id, client_id, actif) VALUES (1,5,TRUE);
INSERT INTO panier_items (panier_id, ouvrage_id, quantite, prix_unitaire) VALUES (1,5,1,34.90);

INSERT INTO listes_cadeaux (id, nom, proprietaire_id, code_partage) VALUES (1,'Anniversaire de Bob',5,'a1b2c3d4e5f6');
INSERT INTO liste_items (liste_id, ouvrage_id, quantite_souhaitee) VALUES (1,2,2),(1,4,1);
