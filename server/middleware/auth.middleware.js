const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

/**
 * @desc    Middleware to protect routes - Verify JWT token
 */
const protect = async (req, res, next) => {
  let token;

  // Check for token in Authorization header (Bearer token)
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'fallback_secret_key_for_development_only'
      );

      // Get user from the token, exclude password
      req.user = await User.findById(decoded.id);

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'The user belonging to this token no longer exists.'
        });
      }

      next();
    } catch (error) {
      console.error(`JWT verification error: ${error.message}`);
      return res.status(401).json({
        success: false,
        message: 'Not authorized, token failed'
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token provided'
    });
  }
};

/**
 * @desc    Middleware to authorize user roles
 * @param   {...string} roles - Allowed roles (e.g., 'ADMIN', 'OFFICER')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(500).json({
        success: false,
        message: 'Authorization middleware used without authentication check.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role (${req.user.role}) is not authorized to access this resource`
      });
    }

    next();
  };
};

// Convenience role-based middlewares
const isUser = authorize('USER');
const isOfficer = authorize('OFFICER');
const isDepartmentHead = authorize('DEPARTMENT_HEAD');
const isAdmin = authorize('ADMIN');

module.exports = {
  protect,
  authorize,
  isUser,
  isOfficer,
  isDepartmentHead,
  isAdmin
};
