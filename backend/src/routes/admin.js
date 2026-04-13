const router = require('express').Router();
const {
  getOverview,
  listUsers, getUser, updateUser, deleteUser,
  listStudentsAdmin, createStudentAdmin, updateStudentAdmin, deleteStudentAdmin,
  listEmployers,
  listOffers, updateOffer, deleteOffer,
  refreshDemoData,
} = require('../controllers/adminController');
const { authenticate } = require('../middleware/auth');
const { requireRole } = require('../middleware/requireRole');

router.use(authenticate, requireRole('admin'));

router.get('/overview', getOverview);

router.get('/users', listUsers);
router.get('/users/:id', getUser);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

router.get('/students', listStudentsAdmin);
router.post('/students', createStudentAdmin);
router.put('/students/:id', updateStudentAdmin);
router.delete('/students/:id', deleteStudentAdmin);

router.get('/employers', listEmployers);

router.get('/offers', listOffers);
router.put('/offers/:id', updateOffer);
router.delete('/offers/:id', deleteOffer);

router.post('/refresh-demo-data', refreshDemoData);

module.exports = router;
