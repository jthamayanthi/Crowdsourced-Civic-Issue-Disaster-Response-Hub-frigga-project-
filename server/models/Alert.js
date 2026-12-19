const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
    message: { type: String, required: true, trim: true, minlength: 5, maxlength: 500 },
    severity: { type: String, enum: ['info', 'warning', 'critical'], default: 'warning' },
    region: { type: String, required: true, trim: true, maxlength: 80 },
    active: { type: Boolean, default: true },
    expiresAt: { type: Date },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Alert', alertSchema);
