const jwt = require('jsonwebtoken');
const User = require('../models/User');

function signToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'dev_secret_change_me', {
    expiresIn: '7d',
  });
}

async function register(req, res, next) {
  try {
    const { name, email, password, role, bio } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: 'Email already registered.' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: role || 'both',
      bio: bio || '',
      avatar: name
        .trim()
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2),
      startingCredits: 10,
      credits: 10,
      isDemo: false,
    });

    const token = signToken(user._id);
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        bio: user.bio,
        avatar: user.avatar,
        credits: user.credits,
        startingCredits: user.startingCredits,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(user._id);
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        bio: user.bio,
        avatar: user.avatar,
        credits: user.credits,
        startingCredits: user.startingCredits,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res) {
  res.json({ message: 'Logged out successfully.' });
}

async function getCurrentUser(req, res) {
  const u = req.user;
  res.json({
    user: {
      id: u._id,
      name: u.name,
      email: u.email,
      role: u.role,
      bio: u.bio,
      avatar: u.avatar,
      credits: u.credits,
      startingCredits: u.startingCredits,
      isDemo: u.isDemo,
      demoKey: u.demoKey,
    },
  });
}

async function updateProfile(req, res, next) {
  try {
    const { name, bio, role } = req.body;
    if (name) req.user.name = name.trim();
    if (bio !== undefined) req.user.bio = bio;
    if (role && ['learner', 'mentor', 'both'].includes(role)) req.user.role = role;
    await req.user.save();
    res.json({ user: req.user });
  } catch (err) {
    next(err);
  }
}

async function listDemoMembers(req, res, next) {
  try {
    const members = await User.find({ isDemo: true }).select('-password').lean();
    res.json({ members });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, logout, getCurrentUser, updateProfile, listDemoMembers };
