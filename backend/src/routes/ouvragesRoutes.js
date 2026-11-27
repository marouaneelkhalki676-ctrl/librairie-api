const router = require('express').Router();
const { authenticate, requireRoles, verifierRole } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const s = require('../validators/schemas');
const c = require('../controllers/ouvragesController');
const avis = require('../controllers/avisController');

// CRUD ouvrages : gestionnaire / éditeur (admin via requireRoles)
const staff = [authenticate, verifierRole('gestionnaire', 'editeur')];

router.get('/', validate(s.ouvrageQuery), c.list);
router.get('/:id', validate(s.idParam), c.get);
router.post('/', ...staff, validate(s.ouvrageCreate), c.create);
router.put('/:id', ...staff, validate(s.ouvrageUpdate), c.update);
router.delete('/:id', ...staff, validate(s.idParam), c.remove);

// Avis & commentaires d'un ouvrage
router.post('/:id/avis', authenticate, requireRoles('client'), validate(s.avisCreate), avis.ajouterAvis);
router.post('/:id/commentaires', authenticate, requireRoles('client'), validate(s.commentaireCreate), avis.soumettre);
module.exports = router;
