const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const DonorProfile = require('../models/DonorProfile');
const DonationRecord = require('../models/DonationRecord');
const { authenticate } = require('../middleware/auth');
const { getOverallEligibility, calculateEligibility } = require('../utils/eligibility');

const router = express.Router();

// Search for donors (anonymous)
router.post('/search', [
  body('bloodGroup').isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).withMessage('Valid blood group is required'),
  body('city').optional().trim(),
  body('pinCode').optional().matches(/^[0-9]{6}$/),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { bloodGroup, city, pinCode, radius } = req.body;

    if (!city && !pinCode) {
      return res.status(400).json({ success: false, message: 'City or PIN code is required' });
    }

    const matchStage = { $match: { blood_group: bloodGroup, is_email_verified: true } };
    const cityFilter = city ? { city } : {};
    const pinFilter = pinCode ? { pin_code: pinCode } : {};
    const locationFilter = (city || pinCode) ? { $or: [cityFilter, pinFilter] } : {};

    const donors = await User.aggregate([
      { $match: { ...matchStage.$match, ...locationFilter } },
      { $lookup: { from: 'donorprofiles', localField: '_id', foreignField: 'user', as: 'profile' } },
      { $unwind: '$profile' },
      { $match: { 'profile.is_searchable': true, 'profile.eligibility_status': 'Eligible' } },
      { $sort: { city: 1, pin_code: 1 } },
      { $limit: 50 },
      { $project: { id: '$_id', blood_group: 1, city: 1, pin_code: 1, eligibility_status: '$profile.eligibility_status' } },
    ]);

    const anonymousDonors = donors.map((donor) => ({
      id: donor.id, // Keep ID for matching, but don't expose personal info
      bloodGroup: donor.blood_group,
      location: `${donor.city} - ${donor.pin_code}`,
      status: donor.eligibility_status,
    }));

    res.json({
      success: true,
      donors: anonymousDonors,
      count: anonymousDonors.length,
    });
  } catch (error) {
    console.error('Search donors error:', error);
    res.status(500).json({ success: false, message: 'Search failed' });
  }
});

// Get current user's donor profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    const profileResult = await DonorProfile.findOne({ user: req.user.id }).lean();
    const user = await User.findById(req.user.id).select('full_name blood_group city pin_code').lean();

    if (!profileResult || !user) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }
    const profile = { ...profileResult, full_name: user.full_name, blood_group: user.blood_group, city: user.city, pin_code: user.pin_code };

    // Calculate eligibility
    const eligibility = calculateEligibility(profile.last_donation_date);
    profile.eligibilityDetails = eligibility;

    // Get donation records
    const donationsResult = await DonationRecord.find({ donor: req.user.id }).sort({ donation_date: -1 }).lean();

    res.json({
      success: true,
      profile,
      donations: donationsResult,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
});

// Update donor profile
router.put('/profile', authenticate, [
  body('lastDonationDate').optional().isISO8601(),
  body('isSearchable').optional().isBoolean(),
  body('receiveNotifications').optional().isBoolean(),
  body('isOver18').optional().isBoolean(),
  body('isUnder65').optional().isBoolean(),
  body('weightOver50kg').optional().isBoolean(),
  body('recentTattoosPiercings').optional().isBoolean(),
  body('medicalHistory').optional().isString(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const {
      lastDonationDate,
      isSearchable,
      receiveNotifications,
      isOver18,
      isUnder65,
      weightOver50kg,
      recentTattoosPiercings,
      medicalHistory,
    } = req.body;

    // Get current profile
    const currentProfile = await DonorProfile.findOne({ user: req.user.id });
    if (!currentProfile) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    // Calculate eligibility
    const newLastDonation = lastDonationDate || currentProfile.last_donation_date;
    const profileData = {
      is_over_18: isOver18 !== undefined ? isOver18 : currentProfile.is_over_18,
      is_under_65: isUnder65 !== undefined ? isUnder65 : currentProfile.is_under_65,
      weight_over_50kg: weightOver50kg !== undefined ? weightOver50kg : currentProfile.weight_over_50kg,
      recent_tattoos_piercings: recentTattoosPiercings !== undefined ? recentTattoosPiercings : currentProfile.recent_tattoos_piercings,
    };

    const eligibility = getOverallEligibility(profileData, newLastDonation);

    const updateFields = {
      last_donation_date: lastDonationDate,
      is_searchable: isSearchable,
      receive_notifications: receiveNotifications,
      is_over_18: isOver18,
      is_under_65: isUnder65,
      weight_over_50kg: weightOver50kg,
      recent_tattoos_piercings: recentTattoosPiercings,
      medical_history: medicalHistory,
      eligibility_status: eligibility.status,
    };

    const $set = {};
    for (const [key, value] of Object.entries(updateFields)) {
      if (value !== undefined) $set[key] = value;
    }

    if (Object.keys($set).length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    const result = await DonorProfile.findOneAndUpdate(
      { user: req.user.id },
      { $set },
      { new: true }
    ).lean();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      profile: result,
      eligibility,
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile' });
  }
});

// Add donation record
router.post('/donations', authenticate, [
  body('donationDate').isISO8601().withMessage('Valid donation date is required'),
  body('location').optional().trim(),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { donationDate, location } = req.body;

    const result = await DonationRecord.create({ donor: req.user.id, donation_date: donationDate, location: location || undefined });

    // Update last donation date in profile
    await DonorProfile.updateOne({ user: req.user.id }, { $set: { last_donation_date: donationDate } });

    // Recalculate eligibility
    const profile = await DonorProfile.findOne({ user: req.user.id });
    if (profile) {
      const eligibility = getOverallEligibility(profile.toObject(), donationDate);
      await DonorProfile.updateOne({ user: req.user.id }, { $set: { eligibility_status: eligibility.status } });
    }

    res.status(201).json({
      success: true,
      message: 'Donation record added successfully',
      donation: result,
    });
  } catch (error) {
    console.error('Add donation error:', error);
    res.status(500).json({ success: false, message: 'Failed to add donation record' });
  }
});

module.exports = router;

