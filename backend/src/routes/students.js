const router = require('express').Router();
const {
  listStudents,
  getStudent,
  getMyProfile,
  updateMyProfile,
  myOffers,
} = require('../controllers/studentController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');

// Student-only routes
router.get('/me', authenticate, requireRole('student'), getMyProfile);
router.get('/me/offers', authenticate, requireRole('student'), myOffers);
router.put('/me', authenticate, requireRole('student'), updateMyProfile);

// Employer + admin routes
router.get('/', authenticate, requireRole('employer', 'admin'), listStudents);
router.get('/:id', authenticate, requireRole('employer', 'admin'), getStudent);

module.exports = router;
