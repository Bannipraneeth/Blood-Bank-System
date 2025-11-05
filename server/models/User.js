const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  full_name: { type: String, required: true },
  email: { type: String, required: true, unique: true, index: true },
  mobile_number: { type: String, required: true, unique: true, index: true },
  password_hash: { type: String, required: true },
  blood_group: { type: String, required: true, enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
  city: { type: String, required: true, index: true },
  pin_code: { type: String, required: true },
  is_email_verified: { type: Boolean, default: false },
  email_verification_token: { type: String, default: null },
  password_reset_token: { type: String, default: null },
  password_reset_expires: { type: Date, default: null },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('User', userSchema);


