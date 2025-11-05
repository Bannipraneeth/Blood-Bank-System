const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  related_request: { type: mongoose.Schema.Types.ObjectId, ref: 'BloodRequest' },
  related_match: { type: mongoose.Schema.Types.ObjectId, ref: 'Match' },
  is_read: { type: Boolean, default: false, index: true },
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });

module.exports = mongoose.model('Notification', notificationSchema);


