const router = require('express').Router();
const { authenticate, requireRoles, verifierRole } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const s = require('../validators/schemas');
const c = require('../controllers/commandesController');

router.use(authenticate);

// Création de commande (validation panier) — client uniquement
router.post('/', requireRoles('client'), validate(s.commandeCreate), c.create);

// Liste : client = ses commandes ; gestionnaire/admin = toutes (logique dans le service)
router.get('/', c.list);

// Détail d'une commande
router.get('/:id', validate(s.idParam), c.get);

// Changement de statut (PUT /api/commandes/:id/status) — gestionnaire / admin
router.put('/:id/status', verifierRole('gestionnaire'), validate(s.commandeStatut), c.updateStatut);

// Alias pratique pour le dashboard : PUT /api/commandes/:id avec { statut }
router.put('/:id', verifierRole('gestionnaire'), validate(s.commandeStatut), c.updateStatut);

module.exports = router;
