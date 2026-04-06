/**
 * Authentication Middleware
 * 
 * Verifies JWT token from Authorization header.
 * Attaches decoded user info to request object for use in controllers.
 */
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    let token;

    // Check for Bearer token in Authorization header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Not authorized to access this route' 
      });
    }

    try {
      // Verify token using secret
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Find user by ID (excluding password field)
      req.user = await User.findById(decoded.id).select('-password');
      
      if (!req.user) {
        return res.status(401).json({ 
          success: false, 
          message: 'User not found' 
        });
      }

      // Check if user account is active
      if (!req.user.isActive) {
        return res.status(401).json({ 
          success: false, 
          message: 'Account is deactivated. Contact admin.' 
        });
      }

      next();
    } catch (error) {
      return res.status(401).json({ 
        success: false, 
        message: 'Not authorized to access this route' 
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = auth;