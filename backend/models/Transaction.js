const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    txCode: { type: String, required: true, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['Booking', 'Refund', 'Earning'], required: true },
    amount: { type: Number, required: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', default: null },
    sessionTitle: { type: String, default: '' },
    description: { type: String, required: true },
  },
  { timestamps: true }
);

transactionSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
