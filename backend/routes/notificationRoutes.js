const express = require('express');
const { getNotifications, markAsRead } = require('../controllers/notificationController');
const { resolveUser } = require('../middleware/authMiddleware');

const router = express.Router();
router.get('/', resolveUser, getNotifications);
router.patch('/:id/read', resolveUser, markAsRead);

module.exports = router;
