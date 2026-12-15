const User = require('../models/User');
const Transaction = require('../models/Transaction');

function genCode(prefix) {
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  const time = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${time}${rand}`;
}

async function getWalletSummary(userId) {
  const user = await User.findById(userId).lean();
  if (!user) throw new Error('User not found');

  const transactions = await Transaction.find({ user: userId })
    .sort({ createdAt: -1 })
    .lean();

  const totalEarned = transactions
    .filter((t) => t.type === 'Earning')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalSpentRaw = transactions
    .filter((t) => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const totalRefunded = transactions
    .filter((t) => t.type === 'Refund')
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    balance: user.credits,
    startingCredits: user.startingCredits,
    totalEarned,
    totalSpent: Math.max(0, totalSpentRaw - totalRefunded),
    transactions,
  };
}

async function recordTransaction({ userId, type, amount, bookingId = null, sessionTitle = '', description, session = null }) {
  const tx = new Transaction({
    txCode: genCode('TX'),
    user: userId,
    type,
    amount,
    booking: bookingId,
    sessionTitle,
    description,
  });
  return session ? tx.save({ session }) : tx.save();
}

module.exports = { genCode, getWalletSummary, recordTransaction };
