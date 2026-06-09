const router = require('express').Router();
const { getResources, createResource, updateResource, deleteResource } = require('../controllers/resource.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');

router.get('/', authenticate, getResources);
router.post('/', authenticate, requireAdmin, createResource);
router.put('/:id', authenticate, requireAdmin, updateResource);
router.delete('/:id', authenticate, requireAdmin, deleteResource);

module.exports = router;
