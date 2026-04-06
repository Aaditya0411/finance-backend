const express = require('express');
const router = express.Router();
const {
  createRecord,
  getRecords,
  getRecord,
  updateRecord,
  deleteRecord
} = require('../controllers/financeController');
const auth = require('../middleware/auth');
const { authorize, checkPermission } = require('../middleware/rbac');
const validators = require('../middleware/validator');

// All routes require authentication
router.use(auth);

// Routes accessible by all authenticated users (viewers, analysts, admins)
router.get('/', checkPermission('read'), getRecords);
router.get('/:id', checkPermission('read'), getRecord);

// Routes restricted to analysts and admins (create/update)
router.post('/', authorize('analyst', 'admin'), validators.createRecord, createRecord);
router.put('/:id', authorize('analyst', 'admin'), validators.updateRecord, updateRecord);

// Delete restricted to admin only
router.delete('/:id', authorize('admin'), deleteRecord);

module.exports = router;