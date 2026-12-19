const Alert = require('../models/Alert');
const { ApiError, asyncHandler } = require('../utils');

exports.listAlerts = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.all !== 'true') {
    filter.active = true;
    filter.$or = [{ expiresAt: { $exists: false } }, { expiresAt: null }, { expiresAt: { $gt: new Date() } }];
  }
  if (req.query.severity) filter.severity = req.query.severity;
  const data = await Alert.find(filter).sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, data });
});

exports.createAlert = asyncHandler(async (req, res) => {
  const alert = await Alert.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, data: alert });
});

exports.updateAlert = asyncHandler(async (req, res) => {
  const alert = await Alert.findById(req.params.id);
  if (!alert) throw new ApiError(404, 'Alert not found');
  ['title', 'message', 'severity', 'region', 'active', 'expiresAt'].forEach((f) => {
    if (req.body[f] !== undefined) alert[f] = req.body[f];
  });
  await alert.save();
  res.json({ success: true, data: alert });
});

exports.deleteAlert = asyncHandler(async (req, res) => {
  const alert = await Alert.findById(req.params.id);
  if (!alert) throw new ApiError(404, 'Alert not found');
  await alert.deleteOne();
  res.json({ success: true, message: 'Alert deleted' });
});
