const mongoose = require('mongoose');

const bloodRequestSchema = new mongoose.Schema({
  requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patient_name: { type: String, required: true },
  required_blood_group: { type: String, required: true, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  required_units: { type: Number, required: true, min: 1 },
  hospital_name: { type: String, required: true },
  hospital_address: { type: String, required: true },
  patient_location_city: { type: String, required: true },
  patient_location_pin: { type: String, required: true },
  primary_contact_name: { type: String, required: true },
  primary_contact_mobile: { type: String, required: true },
  urgency: { type: String, required: true, enum: ['Immediate', 'Within 24 hours', 'Within 48 hours', 'Within 1 week'] },
  notes: { type: String },
  status: { type: String, enum: ['Active', 'Fulfilled', 'Closed'], default: 'Active' },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('BloodRequest', bloodRequestSchema);


