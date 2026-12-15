const mongoose = require('mongoose');

const CATEGORIES = [
  'Programming',
  'Web Development',
  'Design',
  'Communication',
  'Languages',
  'Music',
  'Academics',
];

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const skillSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mentorName: { type: String, required: true },
    category: { type: String, enum: CATEGORIES, required: true, index: true },
    level: { type: String, enum: LEVELS, required: true, index: true },
    duration: { type: Number, enum: [30, 60], required: true },
    creditCost: { type: Number, required: true, min: 1, max: 5 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

skillSchema.index({ title: 'text', mentorName: 'text' });

module.exports = mongoose.model('Skill', skillSchema);
