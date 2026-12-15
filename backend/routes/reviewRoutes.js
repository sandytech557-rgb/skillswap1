const express = require('express');
const { submitReview, getReviews } = require('../controllers/reviewController');
const { resolveUser } = require('../middleware/authMiddleware');

const router = express.Router();
router.post('/', resolveUser, submitReview);
router.get('/:skillId', getReviews);

module.exports = router;
