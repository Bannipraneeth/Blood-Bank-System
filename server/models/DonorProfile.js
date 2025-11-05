const mongoose = require('mongoose');

const donorProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', unique: true, required: true },
  last_donation_date: { type: Date },
  eligibility_status: { type: String, enum: ['Eligible', 'Not Eligible - Temporary', 'Not Eligible - Permanent'], default: 'Eligible' },
  is_searchable: { type: Boolean, default: true },
  receive_notifications: { type: Boolean, default: true },
  is_over_18: { type: Boolean },
  is_under_65: { type: Boolean },
  weight_over_50kg: { type: Boolean },
  recent_tattoos_piercings: { type: Boolean },
  medical_history: { type: String },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('DonorProfile', donorProfileSchema);


