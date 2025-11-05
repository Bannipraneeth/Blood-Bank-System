const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  request: { type: mongoose.Schema.Types.ObjectId, ref: 'BloodRequest', required: true },
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  match_type: { type: String, enum: ['System-Initiated', 'User-Initiated'], required: true },
  status: { type: String, enum: ['Pending', 'Accepted', 'Declined', 'Completed'], default: 'Pending' },
  chat_room_id: { type: String, unique: true, sparse: true },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

matchSchema.index({ request: 1, donor: 1 }, { unique: true });

module.exports = mongoose.model('Match', matchSchema);


