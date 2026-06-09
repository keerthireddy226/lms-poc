const router = require('express').Router();
const { adminDashboard, learnerDashboard } = require('../controllers/dashboard.controller');
const { authenticate, requireAdmin, requireLearner } = require('../middleware/auth.middleware');

router.get('/admin', authenticate, requireAdmin, adminDashboard);
router.get('/learner', authenticate, requireLearner, learnerDashboard);

module.exports = router;
