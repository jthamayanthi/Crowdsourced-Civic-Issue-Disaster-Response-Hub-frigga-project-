const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');
const User = require('../models/User');
const { ApiError, asyncHandler } = require('../utils');

function extractToken(req) {
  const header = req.headers.authorization || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
}

const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) throw new ApiError(401, 'Please log in to continue');
  const payload = jwt.verify(token, jwtSecret);
  const user = await User.findById(payload.id);
  if (!user) throw new ApiError(401, 'This account no longer exists');
  req.user = user;
  next();
});

// Sets req.user when a valid token is present, but never blocks the request.
const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (token) {
    try {
      const payload = jwt.verify(token, jwtSecret);
      req.user = await User.findById(payload.id);
    } catch (_e) {
      req.user = null;
    }
  }
  next();
});

const requireAdmin = (req, _res, next) => {
  if (req.user?.role !== 'admin') return next(new ApiError(403, 'Admin access required'));
  next();
};

module.exports = { protect, optionalAuth, requireAdmin };
