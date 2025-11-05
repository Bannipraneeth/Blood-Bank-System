const express = require('express');
const Match = require('../models/Match');
const ChatMessage = require('../models/ChatMessage');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Get chat messages for a match
router.get('/:matchId/messages', authenticate, async (req, res) => {
  try {
    const { matchId } = req.params;

    // Verify user is part of this match
    const matchDoc = await Match.findById(matchId).populate({ path: 'request', select: 'requester' });
    if (!matchDoc || !(matchDoc.donor?.toString() === req.user.id.toString() || matchDoc.request?.requester?.toString() === req.user.id.toString())) {
      return res.status(404).json({ success: false, message: 'Match not found or access denied' });
    }
    if (matchDoc.status !== 'Accepted') {
      return res.status(400).json({ success: false, message: 'Match not accepted yet' });
    }

    // Get messages
    const messages = await ChatMessage.find({ match: matchId })
      .populate({ path: 'sender', select: 'full_name' })
      .sort({ created_at: 1 })
      .lean();

    // Mark messages as read for the other user
    await ChatMessage.updateMany({ match: matchId, sender: { $ne: req.user.id } }, { $set: { is_read: true } });

    res.json({
      success: true,
      messages: messages.map(m => ({ ...m, sender_name: m.sender?.full_name }))
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch messages' });
  }
});

// Send a message (handled via Socket.io, but also available as REST endpoint)
router.post('/:matchId/messages', authenticate, [
  require('express-validator').body('message').trim().notEmpty().withMessage('Message is required'),
], async (req, res) => {
  try {
    const errors = require('express-validator').validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { matchId } = req.params;
    const { message } = req.body;

    // Verify user is part of this match
    const matchDoc = await Match.findById(matchId).populate({ path: 'request', select: 'requester' });
    if (!matchDoc || !(matchDoc.donor?.toString() === req.user.id.toString() || matchDoc.request?.requester?.toString() === req.user.id.toString())) {
      return res.status(404).json({ success: false, message: 'Match not found or access denied' });
    }
    if (matchDoc.status !== 'Accepted') {
      return res.status(400).json({ success: false, message: 'Match not accepted yet' });
    }

    // Insert message
    const created = await ChatMessage.create({ match: matchId, sender: req.user.id, message });

    // Emit via Socket.io if available
    const io = req.app.get('io');
    if (io) {
        io.to(matchDoc.chat_room_id).emit('new-message', {
        ...created.toObject(),
        sender_name: req.user.email, // Will be replaced with full name in frontend
      });
    }

    res.status(201).json({
      success: true,
      message: created,
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ success: false, message: 'Failed to send message' });
  }
});

// Get all active chats for user
router.get('/my-chats', authenticate, async (req, res) => {
  try {
    const matches = await Match.find({ $and: [ { status: 'Accepted' }, { $or: [ { donor: req.user.id }, { /* requester populated below */ } ] } ] })
      .populate({ path: 'request', select: 'patient_name required_blood_group requester' })
      .populate({ path: 'donor', select: 'full_name' })
      .lean();

    const filtered = matches.filter(m => m.donor?.toString() === req.user.id.toString() || m.request?.requester?.toString() === req.user.id.toString());

    const withLast = await Promise.all(filtered.map(async (m) => {
      const last = await ChatMessage.findOne({ match: m._id }).sort({ created_at: -1 }).lean();
      const userRole = (m.donor?.toString() === req.user.id.toString()) ? 'donor' : 'requester';
      const otherUserName = userRole === 'donor' ? undefined : (m.donor?.full_name);
      return {
        match_id: m._id,
        chat_room_id: m.chat_room_id,
        status: m.status,
        request_id: m.request?._id,
        patient_name: m.request?.patient_name,
        required_blood_group: m.request?.required_blood_group,
        user_role: userRole,
        other_user_name: otherUserName,
        last_message: last?.message,
        last_message_time: last?.created_at,
      };
    }));

    res.json({ success: true, chats: withLast });
  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch chats' });
  }
});

module.exports = router;

