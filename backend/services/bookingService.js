const mongoose = require('mongoose');
const User = require('../models/User');
const Skill = require('../models/Skill');
const TimeSlot = require('../models/TimeSlot');
const Booking = require('../models/Booking');
const Notification = require('../models/Notification');
const { genCode, recordTransaction } = require('./walletService');

async function runWithOptionalTransaction(work) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (err) {
    // Fallback for standalone MongoDB instances that don't support replica-set transactions
    if (err.message && err.message.includes('Transaction numbers are only allowed on a replica set')) {
      return work(null);
    }
    throw err;
  } finally {
    await session.endSession();
  }
}

async function createBooking({ learnerId, skillId, slotId }) {
  return runWithOptionalTransaction(async (session) => {
    const opts = session ? { session } : {};
    const learner = await User.findById(learnerId, null, opts);
    if (!learner) throw Object.assign(new Error('Learner not found'), { statusCode: 404 });

    const skill = await Skill.findById(skillId, null, opts);
    if (!skill) throw Object.assign(new Error('Skill offer not found'), { statusCode: 404 });

    if (skill.mentor.toString() === learnerId.toString()) {
      throw Object.assign(new Error('You cannot book your own skill offer.'), { statusCode: 400 });
    }

    const slot = await TimeSlot.findOneAndUpdate(
      { _id: slotId, skill: skillId, isBooked: false },
      { $set: { isBooked: true, bookedBy: learnerId } },
      { new: true, ...opts }
    );

    if (!slot) {
      throw Object.assign(new Error('This time slot is already occupied or unavailable.'), { statusCode: 409 });
    }

    const now = Date.now();
    const slotStartMs = new Date(slot.startTime).getTime();
    if (slotStartMs <= now) {
      throw Object.assign(new Error('Cannot book a time slot in the past.'), { statusCode: 400 });
    }

    const activeBookings = await Booking.find({ learner: learnerId, status: 'Booked' }, null, opts);
    if (activeBookings.length >= 3) {
      throw Object.assign(
        new Error('You already have 3 active bookings. Complete or cancel one first.'),
        { statusCode: 400 }
      );
    }

    const slotEndMs = slotStartMs + skill.duration * 60 * 1000;
    const hasOverlap = activeBookings.some((b) => {
      const bStart = new Date(b.startTime).getTime();
      const bEnd = bStart + b.duration * 60 * 1000;
      return slotStartMs < bEnd && slotEndMs > bStart;
    });
    if (hasOverlap) {
      throw Object.assign(new Error('You have another session at an overlapping time.'), { statusCode: 400 });
    }

    const updatedLearner = await User.findOneAndUpdate(
      { _id: learnerId, credits: { $gte: skill.creditCost } },
      { $inc: { credits: -skill.creditCost } },
      { new: true, ...opts }
    );
    if (!updatedLearner) {
      throw Object.assign(
        new Error(`Insufficient credits. This session costs ${skill.creditCost} credits.`),
        { statusCode: 400 }
      );
    }

    const booking = new Booking({
      bookingCode: genCode('BK'),
      skill: skill._id,
      slot: slot._id,
      skillTitle: skill.title,
      mentor: skill.mentor,
      mentorName: skill.mentorName,
      learner: learner._id,
      learnerName: learner.name,
      startTime: slot.startTime,
      duration: skill.duration,
      credits: skill.creditCost,
      status: 'Booked',
    });
    await booking.save(opts);

    await recordTransaction({
      userId: learner._id,
      type: 'Booking',
      amount: -skill.creditCost,
      bookingId: booking._id,
      sessionTitle: skill.title,
      description: `Booked "${skill.title}" with ${skill.mentorName}`,
      session,
    });

    await Notification.create(
      [
        {
          user: skill.mentor,
          title: 'New Session Booked',
          message: `${learner.name} booked "${skill.title}" (${booking.bookingCode}).`,
          type: 'booking',
        },
      ],
      opts
    );

    return booking;
  });
}

async function cancelBooking({ bookingId, userId }) {
  return runWithOptionalTransaction(async (session) => {
    const opts = session ? { session } : {};
    const booking = await Booking.findById(bookingId, null, opts);
    if (!booking) throw Object.assign(new Error('Booking not found'), { statusCode: 404 });

    if (booking.learner.toString() !== userId.toString()) {
      throw Object.assign(new Error('You can only cancel your own bookings.'), { statusCode: 403 });
    }
    if (booking.status === 'Completed') {
      throw Object.assign(new Error('Completed sessions cannot be cancelled.'), { statusCode: 400 });
    }
    if (booking.status !== 'Booked') {
      throw Object.assign(new Error('Only booked sessions can be cancelled.'), { statusCode: 400 });
    }

    const hoursUntil = (new Date(booking.startTime).getTime() - Date.now()) / (1000 * 60 * 60);
    const refundAmount = hoursUntil >= 2 ? booking.credits : Math.floor(booking.credits * 0.5);

    booking.status = 'Cancelled';
    await booking.save(opts);

    await TimeSlot.findByIdAndUpdate(booking.slot, { $set: { isBooked: false, bookedBy: null } }, opts);

    if (refundAmount > 0) {
      await User.findByIdAndUpdate(userId, { $inc: { credits: refundAmount } }, opts);
      await recordTransaction({
        userId,
        type: 'Refund',
        amount: refundAmount,
        bookingId: booking._id,
        sessionTitle: booking.skillTitle,
        description:
          hoursUntil >= 2
            ? `100% refund for cancelling "${booking.skillTitle}" (>= 2h notice)`
            : `50% refund for cancelling "${booking.skillTitle}" (< 2h notice)`,
        session,
      });
    }

    return { booking, refundAmount };
  });
}

async function completeBooking({ bookingId, mentorId }) {
  return runWithOptionalTransaction(async (session) => {
    const opts = session ? { session } : {};
    const booking = await Booking.findOneAndUpdate(
      { _id: bookingId, mentor: mentorId, status: 'Booked' },
      { $set: { status: 'Completed' } },
      { new: true, ...opts }
    );

    if (!booking) {
      throw Object.assign(
        new Error('Booking not found, unauthorized, or already completed/cancelled.'),
        { statusCode: 400 }
      );
    }

    if (Date.now() < new Date(booking.startTime).getTime()) {
      throw Object.assign(
        new Error('You can only mark a session Completed after its scheduled start time.'),
        { statusCode: 400 }
      );
    }

    await User.findByIdAndUpdate(mentorId, { $inc: { credits: booking.credits } }, opts);

    await recordTransaction({
      userId: mentorId,
      type: 'Earning',
      amount: booking.credits,
      bookingId: booking._id,
      sessionTitle: booking.skillTitle,
      description: `Earned credits for teaching "${booking.skillTitle}" to ${booking.learnerName}`,
      session,
    });

    await Notification.create(
      [
        {
          user: booking.learner,
          title: 'Session Completed',
          message: `"${booking.skillTitle}" was marked Completed. You can now rate your mentor!`,
          type: 'complete',
        },
      ],
      opts
    );

    return booking;
  });
}

module.exports = { createBooking, cancelBooking, completeBooking };
