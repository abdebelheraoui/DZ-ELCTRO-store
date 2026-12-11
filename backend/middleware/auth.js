// ==========================================
// AUTH MIDDLEWARE: protect & adminOnly
// ==========================================

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// --- protect ---
// Why: some routes (like creating a product) should only be accessible
// to logged-in users. The client sends a JWT token in the Authorization header.
// This middleware verifies the token and attaches the user to req.user.
const protect = async (req, res, next) => {
  try {
    // 1. Get token from the "Authorization: Bearer <token>" header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided, access denied' });
    }

    const token = authHeader.split(' ')[1];

    // 2. Verify the token using the same secret that signed it
    // Why jwt.verify: it checks the signature AND expiration automatically
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Find the user in the database (exclude password from the result)
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }

    // 4. Attach user to request so the next handler can use it
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

// --- optionalProtect ---
// Attaches req.user when a valid Bearer token is sent, without blocking guests
const optionalProtect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (user) req.user = user;
    }
  } catch (error) {
    // Proceed as guest if token is invalid/missing
  }
  next();
};

// --- adminOnly ---
// Why: some routes (like deleting a product) are only for admins.
// This runs AFTER protect, so req.user is already set.
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ message: 'Admin access required' });
  }
};

module.exports = { protect, optionalProtect, adminOnly };
