const express = require('express');
const User = require('../models/User');
const Activity = require('../models/Activity');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/search
// @desc    Search users
// @access  Private
router.get('/search', protect, async (req, res) => {
  try {
    const query = req.query.q;
    
    if (!query) {
      return res.json({ success: true, users: [] });
    }

    const users = await User.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { handle: { $regex: query, $options: 'i' } }
      ]
    }).limit(10);

    const formattedUsers = users.map(user => ({
      id: user._id,
      name: user.name,
      handle: user.handle,
      avatar: user.avatar,
      bio: user.bio,
      verified: user.verified,
      followers: user.followers.length,
      following: user.following.length,
      isFollowing: user.followers.some(id => id.toString() === req.user._id.toString())
    }));

    res.json({ success: true, users: formattedUsers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/users/suggested
// @desc    Get suggested users to follow
// @access  Private
router.get('/suggested', protect, async (req, res) => {
  try {
    const users = await User.find({
      _id: { $ne: req.user._id },
      followers: { $nin: [req.user._id] }
    }).limit(5);

    const formattedUsers = users.map(user => ({
      id: user._id,
      name: user.name,
      handle: user.handle,
      avatar: user.avatar,
      bio: user.bio,
      verified: user.verified,
      followers: user.followers.length,
      isFollowing: false
    }));

    res.json({ success: true, users: formattedUsers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/users/:id
// @desc    Get user profile
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        handle: user.handle,
        avatar: user.avatar,
        bio: user.bio,
        verified: user.verified,
        followers: user.followers.length,
        following: user.following.length,
        isFollowing: user.followers.some(id => id.toString() === req.user._id.toString())
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/users/:id/follow
// @desc    Follow/Unfollow a user
// @access  Private
router.put('/:id/follow', protect, async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot follow yourself' });
    }

    const userToFollow = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);

    if (!userToFollow) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const isFollowing = userToFollow.followers.some(id => id.toString() === req.user._id.toString());

    if (isFollowing) {
      // Unfollow
      userToFollow.followers = userToFollow.followers.filter(
        id => id.toString() !== req.user._id.toString()
      );
      currentUser.following = currentUser.following.filter(
        id => id.toString() !== req.params.id
      );
    } else {
      // Follow
      userToFollow.followers.push(req.user._id);
      currentUser.following.push(req.params.id);
      
      // Create activity
      await Activity.create({
        user: userToFollow._id,
        type: 'follow',
        fromUser: req.user._id
      });
    }

    await userToFollow.save();
    await currentUser.save();

    res.json({
      success: true,
      isFollowing: !isFollowing,
      followers: userToFollow.followers.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/users/:id/followers
// @desc    Get user followers
// @access  Private
router.get('/:id/followers', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('followers', 'name handle avatar verified');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const formattedUsers = user.followers.map(follower => ({
      id: follower._id,
      name: follower.name,
      handle: follower.handle,
      avatar: follower.avatar,
      verified: follower.verified
    }));

    res.json({ success: true, followers: formattedUsers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/users/:id/following
// @desc    Get users that user is following
// @access  Private
router.get('/:id/following', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('following', 'name handle avatar verified');

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const formattedUsers = user.following.map(following => ({
      id: following._id,
      name: following.name,
      handle: following.handle,
      avatar: following.avatar,
      verified: following.verified
    }));

    res.json({ success: true, following: formattedUsers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
