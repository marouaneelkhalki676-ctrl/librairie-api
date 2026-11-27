const pool = require('../config/db');
const AppError = require('../utils/AppError');
const { buildUpdate } = require('../utils/sql');

const ORDERS = {
  recent: 'o.created_at DESC, o.id DESC',
  prix_asc: 'o.prix ASC',
  prix_desc: 'o.prix DESC',
  titre: 'o.titre ASC',
  popularite: 'ventes DESC, o.titre ASC',
  avis: 'note_moyenne DESC, o.titre ASC',
};

const SELECT = `
  SELECT o.id, o.titre, o.auteur, o.isbn, o.description, o.prix, o.stock, o.image_url, o.categorie_id,
         c.nom AS categorie, COALESCE(p.ventes, 0) AS ventes,
         (SELECT ROUND(AVG(a.note), 2) FROM avis a WHERE a.ouvrage_id = o.id) AS note_moyenne
  FROM ouvrages o
  LEFT JOIN categories c ON c.id = o.categorie_id
  LEFT JOIN (
    SELECT ci.ouvrage_id, SUM(ci.quantite) AS ventes
    FROM commande_items ci JOIN commandes cm ON cm.id = ci.commande_id
    WHERE cm.statut IN ('payee', 'expediee') GROUP BY ci.ouvrage_id
  ) p ON p.ouvrage_id = o.id`;

/**
 * Liste des ouvrages.
 * Étape 03 : par défaut on INCLUT les épuisés (stock = 0) pour le front (badge « Épuisé »).
 * Passer ?masquer_epuises=true pour retrouver le comportement Étape 02 (catalogue public filtré).
 */
exports.list = async ({ q, categorie_id, tri, masquer_epuises, page, limit }) => {
  const where = [];
  const params = [];
  if (masquer_epuises) where.push('o.stock > 0');
  if (q) {
    where.push('(o.titre LIKE ? OR o.auteur LIKE ? OR o.isbn LIKE ?)');
    params.push(`%${q}%`, `%${q}%`, `%${q}%`);
  }
  if (categorie_id) { where.push('o.categorie_id = ?'); params.push(categorie_id); }
  const w = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total FROM ouvrages o ${w}`, params);
  const [rows] = await pool.query(
    `${SELECT} ${w} ORDER BY ${ORDERS[tri] || ORDERS.recent} LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit]);
  rows.forEach((r) => {
    r.ventes = Number(r.ventes);
    r.epuise = r.stock === 0;
  });
  return { rows, pagination: { page, limit, total } };
};

/** Détail + avis + commentaires validés. Les épuisés restent visibles (flag epuise). */
exports.getById = async (id) => {
  const [rows] = await pool.query(`${SELECT} WHERE o.id = ?`, [id]);
  const o = rows[0];
  if (!o) throw new AppError(404, 'Ouvrage introuvable');
  o.ventes = Number(o.ventes);
  o.epuise = o.stock === 0;
  [o.avis] = await pool.query(
    `SELECT a.id, a.note, a.commentaire, a.date, u.nom AS client
     FROM avis a JOIN users u ON u.id = a.client_id WHERE a.ouvrage_id = ? ORDER BY a.date DESC`, [id]);
  [o.commentaires] = await pool.query(
    `SELECT c.id, c.contenu, c.date_soumission, u.nom AS client
     FROM commentaires c JOIN users u ON u.id = c.client_id
     WHERE c.ouvrage_id = ? AND c.valide = TRUE ORDER BY c.date_soumission DESC`, [id]);
  return o;
};

exports.create = async (d) => {
  const [r] = await pool.query(
    `INSERT INTO ouvrages (titre, auteur, isbn, description, prix, stock, image_url, categorie_id)
     VALUES (?,?,?,?,?,?,?,?)`,
    [d.titre, d.auteur, d.isbn, d.description || null, d.prix, d.stock ?? 0, d.image_url || null, d.categorie_id || null]);
  return exports.getById(r.insertId);
};

exports.update = async (id, d) => {
  await exports.getById(id);
  const { set, params } = buildUpdate(d, [
    'titre', 'auteur', 'isbn', 'description', 'prix', 'stock', 'image_url', 'categorie_id',
  ]);
  await pool.query(`UPDATE ouvrages SET ${set} WHERE id = ?`, [...params, id]);
  return exports.getById(id);
};

exports.remove = async (id) => {
  await exports.getById(id);
  try {
    await pool.query('DELETE FROM ouvrages WHERE id = ?', [id]);
  } catch (e) {
    // FK RESTRICT si déjà commandé
    if (e.code === 'ER_ROW_IS_REFERENCED_2') {
      throw new AppError(409, 'Impossible de supprimer : ouvrage déjà présent dans une commande');
    }
    throw e;
  }
};
