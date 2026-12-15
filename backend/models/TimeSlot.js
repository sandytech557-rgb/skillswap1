const mongoose = require('mongoose');

const timeSlotSchema = new mongoose.Schema(
  {
    skill: { type: mongoose.Schema.Types.ObjectId, ref: 'Skill', required: true, index: true },
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    startTime: { type: Date, required: true, index: true },
    isBooked: { type: Boolean, default: false, index: true },
    bookedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

timeSlotSchema.index({ skill: 1, startTime: 1 });

module.exports = mongoose.model('TimeSlot', timeSlotSchema);
