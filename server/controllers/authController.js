const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { jwtSecret, jwtExpiresIn } = require('../config/env');
const { ApiError, asyncHandler } = require('../utils');

const sign = (user) => jwt.sign({ id: user._id }, jwtSecret, { expiresIn: jwtExpiresIn });

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  // role is never accepted from the client; admins are created via the seed script
  const user = await User.create({ name, email, password });
  res.status(201).json({ success: true, token: sign(user), user: user.toSafeJSON() });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Incorrect email or password');
  }
  res.json({ success: true, token: sign(user), user: user.toSafeJSON() });
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toSafeJSON() });
});
