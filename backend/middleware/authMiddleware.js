const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function resolveUser(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret_change_me');
      const user = await User.findById(decoded.id);
      if (!user) return res.status(401).json({ message: 'User not found' });
      req.user = user;
      return next();
    }

    const demoKey = req.headers['x-demo-user'];
    if (demoKey) {
      const demoUser = await User.findOne({ demoKey, isDemo: true });
      if (!demoUser) return res.status(404).json({ message: 'Demo member not found' });
      req.user = demoUser;
      return next();
    }

    return res.status(401).json({ message: 'Authentication required' });
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

module.exports = { resolveUser };
