const jwt = require('jsonwebtoken');
const { User } = require('../models');

// JWT token verification middleware
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
};

// Role-based authorization middleware
const authorizeRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: 'Access denied. Insufficient permissions.',
        required: roles,
        current: req.user.role
      });
    }

    next();
  };
};

// Check if user is admin
const requireAdmin = authorizeRole('admin');

// Check if user is admin or owner
const requireAdminOrOwner = authorizeRole('admin', 'owner');

// Check if user is normal user (can rate stores)
const requireUser = authorizeRole('user');

// Check if user is any authenticated user
const requireAuth = authorizeRole('admin', 'owner', 'user');

module.exports = {
  authenticateToken,
  authorizeRole,
  requireAdmin,
  requireAdminOrOwner,
  requireUser,
  requireAuth
};