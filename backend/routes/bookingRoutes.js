const express = require('express');
const {
  getAvailableSlots,
  createBooking,
  cancelBooking,
  completeBooking,
  getLearnerSessions,
  getMentorSessions,
} = require('../controllers/bookingController');
const { resolveUser } = require('../middleware/authMiddleware');

const router = express.Router();
router.get('/slots/:skillId', getAvailableSlots);
router.post('/', resolveUser, createBooking);
router.post('/:id/cancel', resolveUser, cancelBooking);
router.post('/:id/complete', resolveUser, completeBooking);
router.get('/learner', resolveUser, getLearnerSessions);
router.get('/mentor', resolveUser, getMentorSessions);

module.exports = router;
