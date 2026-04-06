const express = require('express');
const router = express.Router();
const {
  getSummary,
  getCategoryBreakdown,
  getMonthlyTrends,
  getStats
} = require('../controllers/dashboardController');
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

router.use(auth);
// Dashboard analytics only for analysts and admins
router.use(authorize('analyst', 'admin'));

router.get('/summary', getSummary);
router.get('/categories', getCategoryBreakdown);
router.get('/trends', getMonthlyTrends);
router.get('/stats', getStats);

module.exports = router;