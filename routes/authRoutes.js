const express = require('express');
const router = express.Router();
const { register, login, getMe } = require('../controllers/authController');
const auth = require('../middleware/auth');
const validators = require('../middleware/validator');

// Public routes
router.post('/register', validators.register, register);
router.post('/login', validators.login, login);

// Protected route
router.get('/me', auth, getMe);

module.exports = router;