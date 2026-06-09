const router = require('express').Router();
const { getLearners, getMyCourses, getMyResources } = require('../controllers/learner.controller');
const { authenticate, requireAdmin, requireLearner } = require('../middleware/auth.middleware');

router.get('/', authenticate, requireAdmin, getLearners);
router.get('/my-courses', authenticate, requireLearner, getMyCourses);
router.get('/my-resources', authenticate, requireLearner, getMyResources);

module.exports = router;
