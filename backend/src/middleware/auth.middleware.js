const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const APIError = require('../utils/APIError');

const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return next(new APIError(401, 'Access denied. No token provided.'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'campus_connect_super_secret_key_msc_degree');
      const user = await User.findById(decoded.id).select('-password');

      if (!user) {
        return next(new APIError(404, 'User associated with this token no longer exists.'));
      }

      req.user = user;
      next();
    } catch (error) {
      return next(new APIError(401, 'Session expired or token invalid. Please log in again.'));
    }
  } catch (error) {
    next(error);
  }
};

const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new APIError(403, `User role '${req.user ? req.user.role : 'anonymous'}' is unauthorized to access this route.`)
      );
    }
    next();
  };
};

module.exports = {
  protect,
  restrictTo,
};
