const express = require('express');
const { v4: uuidv4 } = require('uuid');
const Match = require('../models/Match');
const BloodRequest = require('../models/BloodRequest');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { authenticate } = require('../middleware/auth');
const { sendMatchNotification } = require('../utils/email');

const router = express.Router();

// Request connection with a donor (User-Initiated matching)
router.post('/request-connection', authenticate, async (req, res) => {
  try {
    const { requestId, donorId } = req.body;

    if (!requestId || !donorId) {
      return res.status(400).json({ success: false, message: 'Request ID and Donor ID are required' });
    }

    // Verify request belongs to user
    const requestExists = await BloodRequest.exists({ _id: requestId, requester: req.user.id });
    if (!requestExists) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    // Check if match already exists
    const existingMatch = await Match.findOne({ request: requestId, donor: donorId }).select('_id');
    if (existingMatch) {
      return res.status(400).json({ success: false, message: 'Connection already requested' });
    }

    // Create match
    const match = await Match.create({ request: requestId, donor: donorId, match_type: 'User-Initiated', status: 'Pending' });

    // Get donor info for notification
    const donor = await User.findById(donorId).select('email full_name');

    // Get request details
    const requestDoc = await BloodRequest.findById(requestId).select('required_blood_group required_units requester');

    // Create notification for donor
    await Notification.create({
      user: donorId,
      type: 'connection_request',
      title: 'New Connection Request',
      message: 'Someone has requested to connect with you regarding a blood donation.',
      related_request: requestId,
      related_match: match.id || match._id,
    });

    // Send email to donor
    if (donor && requestDoc) {
      await sendMatchNotification(
        donor.email,
        donor.full_name || 'Donor',
        {
          bloodGroup: requestDoc.required_blood_group,
          units: requestDoc.required_units,
        }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Connection request sent successfully',
      match,
    });
  } catch (error) {
    console.error('Request connection error:', error);
    res.status(500).json({ success: false, message: 'Failed to request connection' });
  }
});

// Get matches for current user (as donor)
router.get('/my-donor-matches', authenticate, async (req, res) => {
  try {
    const matches = await Match.find({ donor: req.user.id })
      .populate({ path: 'request', select: 'patient_name required_blood_group required_units hospital_name hospital_address urgency status' })
      .sort({ created_at: -1 })
      .lean();
    res.json({ success: true, matches });
  } catch (error) {
    console.error('Get donor matches error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch matches' });
  }
});

// Get matches for current user (as requester)
router.get('/my-request-matches', authenticate, async (req, res) => {
  try {
    const matches = await Match.find()
      .populate({ path: 'request', match: { requester: req.user.id }, select: 'requester' })
      .populate({ path: 'donor', select: 'blood_group city pin_code' })
      .sort({ created_at: -1 })
      .lean();
    const filtered = matches.filter(m => m.request); // only those belonging to requester
    const anonymized = filtered.map(m => ({
      ...m,
      donorCity: m.donor?.city,
      donorPin: m.donor?.pin_code,
      donor: undefined,
    }));
    res.json({ success: true, matches: anonymized });
  } catch (error) {
    console.error('Get request matches error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch matches' });
  }
});

// Accept match (donor accepts request)
router.post('/:matchId/accept', authenticate, async (req, res) => {
  try {
    const { matchId } = req.params;

    // Verify match belongs to user as donor
    const matchDoc = await Match.findOne({ _id: matchId, donor: req.user.id })
      .populate({ path: 'request', select: 'requester required_blood_group required_units' })
      .populate({ path: 'request.requester', model: 'User', select: 'email full_name' });

    if (!matchDoc) {
      return res.status(404).json({ success: false, message: 'Match not found' });
    }
    if (matchDoc.status !== 'Pending') {
      return res.status(400).json({ success: false, message: 'Match already processed' });
    }

    // Generate chat room ID
    const chatRoomId = uuidv4();

    // Update match status and create chat room
    await Match.updateOne({ _id: matchId }, { $set: { status: 'Accepted', chat_room_id: chatRoomId } });

    // Create notification for requester
    await Notification.create({
      user: matchDoc.request.requester,
      type: 'match_accepted',
      title: 'Donor Accepted Your Request',
      message: 'A donor has accepted your blood request. You can now chat with them.',
      related_request: matchDoc.request._id,
      related_match: matchId,
    });

    // Send email to requester
    const requester = await User.findById(matchDoc.request.requester).select('email full_name');
    await sendMatchNotification(
      requester.email,
      requester.full_name || 'Recipient',
      {
        bloodGroup: matchDoc.request.required_blood_group,
        units: matchDoc.request.required_units,
      }
    );

    res.json({
      success: true,
      message: 'Match accepted successfully',
      chatRoomId: chatRoomId,
    });
  } catch (error) {
    console.error('Accept match error:', error);
    res.status(500).json({ success: false, message: 'Failed to accept match' });
  }
});

// Decline match
router.post('/:matchId/decline', authenticate, async (req, res) => {
  try {
    const { matchId } = req.params;

    const matchExists = await Match.findOne({ _id: matchId, donor: req.user.id }).select('_id');
    if (!matchExists) {
      return res.status(404).json({ success: false, message: 'Match not found' });
    }
    await Match.updateOne({ _id: matchId }, { $set: { status: 'Declined' } });

    res.json({
      success: true,
      message: 'Match declined successfully',
    });
  } catch (error) {
    console.error('Decline match error:', error);
    res.status(500).json({ success: false, message: 'Failed to decline match' });
  }
});

module.exports = router;

