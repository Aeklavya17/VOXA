const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'voxa_secret_key_2024', {
    expiresIn: '30d'
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', async (req, res) => {
  try {
    console.log('Register request received:', req.body);
    const { name, handle, email, password } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ $or: [{ email }, { handle: handle.startsWith('@') ? handle : '@' + handle }] });

    if (userExists) {
      return res.status(400).json({ 
        success: false, 
        message: userExists.email === email ? 'Email already registered' : 'Handle already taken' 
      });
    }

    // Create user
    const user = await User.create({
      name,
      handle,
      email,
      password
    });

    // Generate token
    const token = generateToken(user._id);

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });

    res.status(201).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        handle: user.handle,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        verified: user.verified,
        followers: user.followers.length,
        following: user.following.length
      },
      token
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', async (req, res) => {
  try {
    console.log('Login request received:', req.body);
    const { email, password } = req.body;

    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user._id);

    // Set cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000
    });

    res.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        handle: user.handle,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        verified: user.verified,
        followers: user.followers.length,
        following: user.following.length
      },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    res.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        handle: user.handle,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        verified: user.verified,
        followers: user.followers.length,
        following: user.following.length,
        isPrivate: user.isPrivate,
        notifications: user.notifications,
        darkMode: user.darkMode
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/auth/logout
// @desc    Logout user
// @access  Private
router.post('/logout', (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0)
  });
  res.json({ success: true, message: 'Logged out successfully' });
});

// @route   PUT /api/auth/update
// @desc    Update user profile
// @access  Private
router.put('/update', protect, async (req, res) => {
  try {
    const { name, bio, avatar, isPrivate, notifications, darkMode } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, bio, avatar, isPrivate, notifications, darkMode },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        handle: user.handle,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        verified: user.verified,
        followers: user.followers.length,
        following: user.following.length,
        isPrivate: user.isPrivate,
        notifications: user.notifications,
        darkMode: user.darkMode
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
