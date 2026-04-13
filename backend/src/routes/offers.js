const router = require('express').Router();
const {
  createOffer,
  myOffers,
  offersForStudent,
  updateOfferStatus,
  withdrawOffer,
} = require('../controllers/offerController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');

// Employer routes
router.post('/', authenticate, requireRole('employer'), createOffer);
router.get('/', authenticate, requireRole('employer'), myOffers);
router.get('/student/:studentId', authenticate, requireRole('employer'), offersForStudent);
router.put('/:id/withdraw', authenticate, requireRole('employer'), withdrawOffer);

// Student routes
router.put('/:id/status', authenticate, requireRole('student'), updateOfferStatus);

module.exports = router;
