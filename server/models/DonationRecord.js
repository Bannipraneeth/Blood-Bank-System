const mongoose = require('mongoose');

const donationRecordSchema = new mongoose.Schema({
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  donation_date: { type: Date, required: true },
  location: { type: String },
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });

module.exports = mongoose.model('DonationRecord', donationRecordSchema);


