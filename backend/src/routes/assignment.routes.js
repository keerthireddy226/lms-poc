const router = require('express').Router();
const { assignCourse, getAssignments, deleteAssignment } = require('../controllers/assignment.controller');
const { authenticate, requireAdmin } = require('../middleware/auth.middleware');

router.post('/course', authenticate, requireAdmin, assignCourse);
router.get('/', authenticate, requireAdmin, getAssignments);
router.delete('/:id', authenticate, requireAdmin, deleteAssignment);

module.exports = router;
