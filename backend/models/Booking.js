const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, required: true, unique: true, index: true },
    skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', required: true },
    slot: { type: mongoose.Schema.Types.ObjectId, ref: 'TimeSlot', required: true, index: true },
    skillTitle: { type: String, required: true },
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mentorName: { type: String, required: true },
    learner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    learnerName: { type: String, required: true },
    startTime: { type: Date, required: true, index: true },
    duration: { type: Number, enum: [30, 60], required: true },
    credits: { type: Number, required: true, min: 1, max: 5 },
    status: {
      type: String,
      enum: ['Booked', 'Completed', 'Cancelled'],
      default: 'Booked',
      index: true,
    },
    rated: { type: Boolean, default: false },
    rating: { type: Number, min: 1, max: 5, default: null },
  },
  { timestamps: true }
);

bookingSchema.index({ learner: 1, status: 1 });
bookingSchema.index({ mentor: 1, startTime: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
