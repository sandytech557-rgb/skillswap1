const { getWalletSummary } = require('../services/walletService');

async function getWallet(req, res, next) {
  try {
    const summary = await getWalletSummary(req.user._id);
    res.json(summary);
  } catch (err) {
    next(err);
  }
}

module.exports = { getWallet };
