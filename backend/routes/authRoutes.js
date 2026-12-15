const express = require('express');
const { register, login, logout, getCurrentUser, updateProfile, listDemoMembers } = require('../controllers/authController');
const { resolveUser } = require('../middleware/authMiddleware');

const router = express.Router();
router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/demo-members', listDemoMembers);
router.get('/me', resolveUser, getCurrentUser);
router.put('/profile', resolveUser, updateProfile);

module.exports = router;
