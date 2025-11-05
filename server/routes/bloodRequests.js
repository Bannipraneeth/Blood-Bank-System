const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const DonorProfile = require('../models/DonorProfile');
const BloodRequest = require('../models/BloodRequest');
const Match = require('../models/Match');
const Notification = require('../models/Notification');
const { authenticate } = require('../middleware/auth');
const { sendBloodRequestNotification } = require('../utils/email');

const router = express.Router();

// Create blood request
router.post('/', authenticate, [
  body('patientName').trim().notEmpty().withMessage('Patient name is required'),
  body('requiredBloodGroup').isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).withMessage('Valid blood group is required'),
  body('requiredUnits').isInt({ min: 1 }).withMessage('At least 1 unit is required'),
  body('hospitalName').trim().notEmpty().withMessage('Hospital name is required'),
  body('hospitalAddress').trim().notEmpty().withMessage('Hospital address is required'),
  body('patientLocationCity').trim().notEmpty().withMessage('Patient location city is required'),
  body('patientLocationPin').matches(/^[0-9]{6}$/).withMessage('Valid 6-digit PIN code is required'),
  body('primaryContactName').trim().notEmpty().withMessage('Primary contact name is required'),
  body('primaryContactMobile').matches(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/).withMessage('Valid mobile number is required'),
  body('urgency').isIn(['Immediate', 'Within 24 hours', 'Within 48 hours', 'Within 1 week']).withMessage('Valid urgency level is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const {
      patientName,
      requiredBloodGroup,
      requiredUnits,
      hospitalName,
      hospitalAddress,
      patientLocationCity,
      patientLocationPin,
      primaryContactName,
      primaryContactMobile,
      urgency,
      notes,
    } = req.body;

    // Note: In production, encrypt sensitive contact information
    // const encryptedContactMobile = encrypt(primaryContactMobile);

    const request = await BloodRequest.create({
      requester: req.user.id,
      patient_name: patientName,
      required_blood_group: requiredBloodGroup,
      required_units: requiredUnits,
      hospital_name: hospitalName,
      hospital_address: hospitalAddress,
      patient_location_city: patientLocationCity,
      patient_location_pin: patientLocationPin,
      primary_contact_name: primaryContactName,
      primary_contact_mobile: primaryContactMobile,
      urgency,
      notes: notes || undefined,
    });

    // System-initiated matching: Find eligible donors
    const donors = await User.aggregate([
      { $match: { blood_group: requiredBloodGroup, is_email_verified: true, $or: [ { city: patientLocationCity }, { pin_code: patientLocationPin } ] } },
      { $lookup: { from: 'donorprofiles', localField: '_id', foreignField: 'user', as: 'profile' } },
      { $unwind: '$profile' },
      { $match: { 'profile.is_searchable': true, 'profile.receive_notifications': true, 'profile.eligibility_status': 'Eligible' } },
      { $project: { email: 1, full_name: 1, city: 1, pin_code: 1 } },
    ]);

    // Send notifications to matching donors
    for (const donor of donors) {
      await Match.updateOne(
        { request: request._id, donor: donor._id },
        { $setOnInsert: { match_type: 'System-Initiated', status: 'Pending' } },
        { upsert: true }
      );

      await Notification.create({
        user: donor._id,
        type: 'blood_request',
        title: 'New Blood Request',
        message: `A new blood request for ${requiredBloodGroup} has been posted in ${patientLocationCity}`,
        related_request: request._id,
      });

      // Send email notification
      await sendBloodRequestNotification(
        donor.email,
        donor.full_name || 'Donor',
        {
          bloodGroup: requiredBloodGroup,
          units: requiredUnits,
          hospital: hospitalName,
          location: `${patientLocationCity} - ${patientLocationPin}`,
          urgency,
        }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Blood request created successfully',
      request: {
        id: request.id || request._id,
        patientName: request.patient_name,
        requiredBloodGroup: request.required_blood_group,
        requiredUnits: request.required_units,
        urgency: request.urgency,
        status: request.status,
        createdAt: request.created_at,
      },
    });
  } catch (error) {
    console.error('Create blood request error:', error);
    res.status(500).json({ success: false, message: 'Failed to create blood request' });
  }
});

// Get all requests for current user
router.get('/my-requests', authenticate, async (req, res) => {
  try {
    const requests = await BloodRequest.find({ requester: req.user.id })
      .sort({ created_at: -1 })
      .lean();

    res.json({ success: true, requests });
  } catch (error) {
    console.error('Get requests error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch requests' });
  }
});

// Get single request
router.get('/:id', authenticate, async (req, res) => {
  try {
    const request = await BloodRequest.findOne({ _id: req.params.id, requester: req.user.id }).lean();
    if (!request) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    res.json({ success: true, request });
  } catch (error) {
    console.error('Get request error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch request' });
  }
});

// Update request
router.put('/:id', authenticate, [
  body('requiredUnits').optional().isInt({ min: 1 }),
  body('urgency').optional().isIn(['Immediate', 'Within 24 hours', 'Within 48 hours', 'Within 1 week']),
  body('status').optional().isIn(['Active', 'Fulfilled', 'Closed']),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const exists = await BloodRequest.exists({ _id: req.params.id, requester: req.user.id });
    if (!exists) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }
    const allowed = ['requiredUnits', 'urgency', 'notes', 'status'];
    const mapped = {};
    for (const [k, v] of Object.entries(req.body)) {
      if (allowed.includes(k) && v !== undefined) {
        const dbKey = k.replace(/([A-Z])/g, '_$1').toLowerCase();
        mapped[dbKey] = v;
      }
    }
    if (Object.keys(mapped).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields to update' });
    }
    const updated = await BloodRequest.findOneAndUpdate(
      { _id: req.params.id },
      { $set: mapped },
      { new: true }
    );
    res.json({ success: true, message: 'Request updated successfully', request: updated });
  } catch (error) {
    console.error('Update request error:', error);
    res.status(500).json({ success: false, message: 'Failed to update request' });
  }
});

// Delete/Close request
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const result = await BloodRequest.findOneAndUpdate(
      { _id: req.params.id, requester: req.user.id },
      { $set: { status: 'Closed' } },
      { new: true }
    );

    if (!result) {
      return res.status(404).json({ success: false, message: 'Request not found' });
    }

    res.json({
      success: true,
      message: 'Request closed successfully',
    });
  } catch (error) {
    console.error('Delete request error:', error);
    res.status(500).json({ success: false, message: 'Failed to close request' });
  }
});

module.exports = router;

