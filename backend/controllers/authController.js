// ==========================================
// AUTH CONTROLLER: register, login, getMe
// ==========================================

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper: generate a JWT token containing the user's id
// Why JWT: it lets the server verify identity without storing sessions
// The token is signed with a secret key and expires after JWT_EXPIRES_IN
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

// POST /api/auth/register
// Create a new user account (role is always "user", never from request body)
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if the email is already taken
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Create user (password is hashed automatically by the pre-save hook)
    // Why we don't take "role" from body: a user shouldn't make themselves admin
    const user = await User.create({ name, email, password });

    // Return user info + token so the client is logged in immediately
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// POST /api/auth/login
// Authenticate user with email + password, return a JWT
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user and include password field (normally excluded)
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Compare the plain-text password with the stored bcrypt hash
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// GET /api/auth/me
// Return the currently logged-in user's info (requires valid token)
const getMe = async (req, res) => {
  try {
    // req.user is set by the protect middleware
    res.json({
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = { register, login, getMe };
