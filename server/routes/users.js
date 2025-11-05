const express = require('express');
const Notification = require('../models/Notification');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Get notifications
router.get('/notifications', authenticate, async (req, res) => {
  try {
    const { unreadOnly } = req.query;

    const filter = { user: req.user.id };
    if (unreadOnly === 'true') filter.is_read = false;
    const notifications = await Notification.find(filter).sort({ created_at: -1 }).limit(50).lean();
    res.json({ success: true, notifications });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
  }
});

// Mark notification as read
router.put('/notifications/:id/read', authenticate, async (req, res) => {
  try {
    const result = await Notification.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { $set: { is_read: true } },
      { new: true }
    );

    if (!result) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    res.json({
      success: true,
      message: 'Notification marked as read',
    });
  } catch (error) {
    console.error('Mark notification error:', error);
    res.status(500).json({ success: false, message: 'Failed to mark notification' });
  }
});

// Mark all notifications as read
router.put('/notifications/read-all', authenticate, async (req, res) => {
  try {
    await Notification.updateMany({ user: req.user.id, is_read: false }, { $set: { is_read: true } });

    res.json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (error) {
    console.error('Mark all notifications error:', error);
    res.status(500).json({ success: false, message: 'Failed to mark notifications' });
  }
});

module.exports = router;

