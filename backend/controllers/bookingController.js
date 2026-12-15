const Booking = require('../models/Booking');
const TimeSlot = require('../models/TimeSlot');
const bookingService = require('../services/bookingService');

async function getAvailableSlots(req, res, next) {
  try {
    const slots = await TimeSlot.find({
      skill: req.params.skillId,
      isBooked: false,
      startTime: { $gt: new Date() },
    })
      .sort({ startTime: 1 })
      .lean();
    res.json({ slots });
  } catch (err) {
    next(err);
  }
}

async function createBooking(req, res, next) {
  try {
    const { skillId, slotId } = req.body;
    const booking = await bookingService.createBooking({
      learnerId: req.user._id,
      skillId,
      slotId,
    });
    res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
}

async function cancelBooking(req, res, next) {
  try {
    const result = await bookingService.cancelBooking({
      bookingId: req.params.id,
      userId: req.user._id,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function completeBooking(req, res, next) {
  try {
    const booking = await bookingService.completeBooking({
      bookingId: req.params.id,
      mentorId: req.user._id,
    });
    res.json({ booking });
  } catch (err) {
    next(err);
  }
}

async function getLearnerSessions(req, res, next) {
  try {
    const bookings = await Booking.find({ learner: req.user._id })
      .sort({ startTime: 1 })
      .lean();
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
}

async function getMentorSessions(req, res, next) {
  try {
    const bookings = await Booking.find({ mentor: req.user._id })
      .sort({ startTime: 1 })
      .lean();
    res.json({ bookings });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAvailableSlots,
  createBooking,
  cancelBooking,
  completeBooking,
  getLearnerSessions,
  getMentorSessions,
};
