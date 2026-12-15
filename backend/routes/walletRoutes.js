const express = require('express');
const { getWallet } = require('../controllers/walletController');
const { resolveUser } = require('../middleware/authMiddleware');

const router = express.Router();
router.get('/', resolveUser, getWallet);

module.exports = router;
