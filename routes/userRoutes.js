const express = require('express');
const router = express.Router();
const { getUsers, updateRole, toggleStatus } = require('../controllers/userController');
const auth = require('../middleware/auth');
const { authorize } = require('../middleware/rbac');

// All routes require authentication and admin role
router.use(auth);
router.use(authorize('admin'));

router.get('/', getUsers);
router.put('/:id/role', updateRole);
router.put('/:id/status', toggleStatus);

module.exports = router;