const jwt = require('jsonwebtoken');
const responseHandler = require('../utils/responseHandler');

/**
 * Verify JWT token
 */
const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return responseHandler.error(res, 'Authorization header is required', 401);
    }

    // Extract token from "Bearer <token>" format
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return responseHandler.error(res, 'Invalid authorization header format. Use: Bearer <token>', 401);
    }

    const token = parts[1];

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return responseHandler.error(res, 'Token has expired', 401);
    }
    if (error.name === 'JsonWebTokenError') {
      return responseHandler.error(res, 'Invalid token', 401);
    }
    return responseHandler.error(res, 'Authentication failed', 401);
  }
};

module.exports = {
  verifyToken
};