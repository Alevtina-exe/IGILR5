const express = require('express');
const { register, login, getMe, googleAuth, googleCallback } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
// Вход через Google (OAuth 2.0, «от 7 баллов»)
router.get('/google', googleAuth);
router.get('/google/callback', googleCallback);

module.exports = router;