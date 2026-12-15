const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['learner', 'mentor', 'both'], default: 'both' },
    bio: { type: String, default: '' },
    avatar: { type: String, default: '' },
    startingCredits: { type: Number, default: 10, min: 0 },
    credits: { type: Number, default: 10, min: 0 },
    isDemo: { type: Boolean, default: false },
    demoKey: { type: String, sparse: true, index: true },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
