const express = require('express');
const Activity = require('../models/Activity');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/activity
// @desc    Get user activities
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const filter = req.query.filter || 'all';
    
    let query = { user: req.user._id };
    
    if (filter !== 'all') {
      if (filter === 'follows') {
        query.type = 'follow';
      } else if (filter === 'replies') {
        query.type = 'reply';
      } else if (filter === 'likes') {
        query.type = 'like';
      } else if (filter === 'reposts') {
        query.type = 'repost';
      }
    }

    const activities = await Activity.find(query)
      .populate('fromUser', 'name handle avatar verified')
      .populate('post', 'content')
      .sort({ createdAt: -1 })
      .limit(50);

    const currentUser = await User.findById(req.user._id);

    const formattedActivities = activities.map(activity => ({
      id: activity._id,
      type: activity.type,
      user: {
        id: activity.fromUser._id,
        name: activity.fromUser.name,
        handle: activity.fromUser.handle,
        avatar: activity.fromUser.avatar,
        verified: activity.fromUser.verified
      },
      following: currentUser.following.some(id => id.toString() === activity.fromUser._id.toString()),
      post: activity.post ? {
        id: activity.post._id,
        content: activity.post.content.substring(0, 100)
      } : null,
      time: formatTime(activity.createdAt),
      read: activity.read
    }));

    res.json({ success: true, activities: formattedActivities });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/activity/read
// @desc    Mark all activities as read
// @access  Private
router.put('/read', protect, async (req, res) => {
  try {
    await Activity.updateMany(
      { user: req.user._id, read: false },
      { read: true }
    );

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/activity/unread-count
// @desc    Get unread activity count
// @access  Private
router.get('/unread-count', protect, async (req, res) => {
  try {
    const count = await Activity.countDocuments({
      user: req.user._id,
      read: false
    });

    res.json({ success: true, count });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Helper function to format time
function formatTime(date) {
  const now = new Date();
  const diff = now - new Date(date);
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'now';
  if (minutes < 60) return `${minutes}m`;
  if (hours < 24) return `${hours}h`;
  if (days < 7) return `${days}d`;
  return new Date(date).toLocaleDateString();
}

module.exports = router;
