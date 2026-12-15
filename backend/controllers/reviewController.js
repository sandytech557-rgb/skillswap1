const Booking = require('../models/Booking');
const Review = require('../models/Review');
const Skill = require('../models/Skill');

async function submitReview(req, res, next) {
  try {
    const { bookingId, stars, comment = '' } = req.body;
    const numStars = Number(stars);
    if (!Number.isInteger(numStars) || numStars < 1 || numStars > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5 stars.' });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found.' });
    if (booking.learner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only rate your own sessions.' });
    }
    if (booking.status !== 'Completed') {
      return res.status(400).json({ message: 'You can only rate completed sessions.' });
    }
    if (booking.rated) {
      return res.status(400).json({ message: 'You have already rated this session.' });
    }

    const review = await Review.create({
      booking: booking._id,
      skill: booking.skill,
      learner: req.user._id,
      mentor: booking.mentor,
      stars: numStars,
      comment: comment.trim(),
    });

    booking.rated = true;
    booking.rating = numStars;
    await booking.save();

    const skill = await Skill.findById(booking.skill);
    if (skill) {
      const prevTotal = skill.rating * skill.ratingCount;
      skill.ratingCount += 1;
      skill.rating = Number(((prevTotal + numStars) / skill.ratingCount).toFixed(1));
      await skill.save();
    }

    res.status(201).json({ review });
  } catch (err) {
    next(err);
  }
}

async function getReviews(req, res, next) {
  try {
    const reviews = await Review.find({ skill: req.params.skillId })
      .populate('learner', 'name avatar')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
}

module.exports = { submitReview, getReviews };
