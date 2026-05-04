const express = require('express');
const Post = require('../models/Post');
const Activity = require('../models/Activity');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { scorePost, updateUserInterests } = require('../utils/keywords');

const router = express.Router();

// @route   GET /api/posts
// @desc    Get all posts (feed)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const filter = req.query.filter || 'forYou';

    const currentUser = await User.findById(req.user._id);
    let visibleUserIds = [];

    if (filter === 'following') {
      // Following tab: show posts from followed users, chronological
      visibleUserIds = [...currentUser.following];

      const posts = await Post.find({
        isReply: false,
        author: { $in: visibleUserIds }
      })
        .populate('author', 'name handle avatar verified')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

      const formattedPosts = posts.map(post => formatPostForClient(post, req.user._id));
      return res.json({ success: true, posts: formattedPosts });
    }

    // "For You" tab: interest-based + random ordering
    const followingAndMe = [...currentUser.following, req.user._id];
    const visibleUsers = await User.find({
      $or: [
        { isPrivate: false },
        { _id: { $in: followingAndMe } }
      ]
    }).select('_id');
    visibleUserIds = visibleUsers.map(u => u._id);

    // Fetch a larger pool of recent posts to score and shuffle
    const poolSize = Math.max(limit * 5, 100);
    const posts = await Post.find({
      isReply: false,
      author: { $in: visibleUserIds }
    })
      .populate('author', 'name handle avatar verified')
      .sort({ createdAt: -1 })
      .limit(poolSize);

    const userInterests = currentUser.interests || new Map();
    const hasInterests = userInterests.size > 0;

    // Score each post: relevance + engagement + recency + randomness
    const scored = posts.map(post => {
      // Interest relevance score (0+)
      const relevance = hasInterests
        ? scorePost(post, userInterests)
        : 0;

      // Engagement score: popular posts get a small boost
      const engagement = Math.log2(1 + post.likes.length + post.replies.length + post.reposts.length);

      // Recency: slight boost for newer posts (decays over hours)
      const hoursOld = (Date.now() - new Date(post.createdAt).getTime()) / (1000 * 60 * 60);
      const recency = Math.max(0, 10 - hoursOld * 0.1);

      // Random factor to keep feed fresh and diverse
      const randomFactor = Math.random() * 8;

      const totalScore = (relevance * 5) + (engagement * 1.5) + recency + randomFactor;

      return { post, totalScore };
    });

    // Sort by score descending, then paginate
    scored.sort((a, b) => b.totalScore - a.totalScore);
    const start = (page - 1) * limit;
    const paged = scored.slice(start, start + limit);

    const formattedPosts = paged.map(({ post }) => formatPostForClient(post, req.user._id));

    res.json({ success: true, posts: formattedPosts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/posts/user/:userId
// @desc    Get posts by user
// @access  Private
router.get('/user/:userId', protect, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.userId);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (targetUser.isPrivate && targetUser._id.toString() !== req.user._id.toString()) {
      const currentUser = await User.findById(req.user._id);
      if (!currentUser.following.some(id => id.toString() === targetUser._id.toString())) {
        return res.json({ success: true, posts: [] });
      }
    }

    const filter = req.query.filter || 'threads';
    let query = { author: req.params.userId };

    if (filter === 'threads') {
      query.isReply = false;
    } else if (filter === 'replies') {
      query.isReply = true;
    } else if (filter === 'reposts') {
      query = { reposts: req.params.userId };
    }

    const posts = await Post.find(query)
      .populate('author', 'name handle avatar verified')
      .sort({ createdAt: -1 });

    const formattedPosts = posts.map(post => ({
      id: post._id,
      author: post.author.name,
      handle: post.author.handle,
      avatar: post.author.avatar,
      verified: post.author.verified,
      content: post.content,
      image: post.image,
      video: post.video,
      location: post.location,
      time: formatTime(post.createdAt),
      likes: post.likes.length,
      replies: post.replies.length,
      reposts: post.reposts.length,
      liked: post.likes.some(id => id.toString() === req.user._id.toString()),
      reposted: post.reposts.some(id => id.toString() === req.user._id.toString()),
      authorId: post.author._id
    }));

    res.json({ success: true, posts: formattedPosts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/posts/:id
// @desc    Get single post
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'name handle avatar verified')
      .populate({
        path: 'replies',
        populate: { path: 'author', select: 'name handle avatar verified' }
      });

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const formattedPost = {
      id: post._id,
      author: post.author.name,
      handle: post.author.handle,
      avatar: post.author.avatar,
      verified: post.author.verified,
      content: post.content,
      image: post.image,
      video: post.video,
      location: post.location,
      time: formatTime(post.createdAt),
      likes: post.likes.length,
      replies: post.replies.length,
      reposts: post.reposts.length,
      liked: post.likes.some(id => id.toString() === req.user._id.toString()),
      reposted: post.reposts.some(id => id.toString() === req.user._id.toString()),
      authorId: post.author._id,
      repliesList: post.replies.map(reply => ({
        id: reply._id,
        author: reply.author.name,
        handle: reply.author.handle,
        avatar: reply.author.avatar,
        verified: reply.author.verified,
        content: reply.content,
        time: formatTime(reply.createdAt),
        likes: reply.likes.length,
        liked: reply.likes.some(id => id.toString() === req.user._id.toString())
      }))
    };

    res.json({ success: true, post: formattedPost });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/posts
// @desc    Create a post
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { content, image, video, location } = req.body;

    if (!content?.trim() && !image && !video) {
      return res.status(400).json({ success: false, message: 'Post must have text, an image, or a video' });
    }

    const post = await Post.create({
      author: req.user._id,
      content: content || '',
      image,
      video,
      location
    });

    await post.populate('author', 'name handle avatar verified');

    const formattedPost = {
      id: post._id,
      author: post.author.name,
      handle: post.author.handle,
      avatar: post.author.avatar,
      verified: post.author.verified,
      content: post.content,
      image: post.image,
      video: post.video,
      location: post.location,
      time: 'now',
      likes: 0,
      replies: 0,
      reposts: 0,
      liked: false,
      reposted: false,
      authorId: post.author._id
    };

    res.status(201).json({ success: true, post: formattedPost });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/posts/:id/reply
// @desc    Reply to a post
// @access  Private
router.post('/:id/reply', protect, async (req, res) => {
  try {
    const parentPost = await Post.findById(req.params.id).populate('author');

    if (!parentPost) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const reply = await Post.create({
      author: req.user._id,
      content: req.body.content,
      parentPost: parentPost._id,
      isReply: true
    });

    // Add reply to parent post
    parentPost.replies.push(reply._id);
    await parentPost.save();

    // Create activity for post author
    if (parentPost.author._id.toString() !== req.user._id.toString()) {
      await Activity.create({
        user: parentPost.author._id,
        type: 'reply',
        fromUser: req.user._id,
        post: parentPost._id
      });
    }

    await reply.populate('author', 'name handle avatar verified');

    res.status(201).json({
      success: true,
      reply: {
        id: reply._id,
        author: reply.author.name,
        handle: reply.author.handle,
        avatar: reply.author.avatar,
        verified: reply.author.verified,
        content: reply.content,
        time: 'now',
        likes: 0,
        liked: false
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/posts/:id/like
// @desc    Like/Unlike a post
// @access  Private
router.put('/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author');

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const isLiked = post.likes.some(id => id.toString() === req.user._id.toString());

    if (isLiked) {
      post.likes = post.likes.filter(id => id.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);

      // Create activity for post author
      if (post.author._id.toString() !== req.user._id.toString()) {
        await Activity.create({
          user: post.author._id,
          type: 'like',
          fromUser: req.user._id,
          post: post._id
        });
      }
    }

    await post.save();

    // Update user interests based on liked/unliked post content
    try {
      const currentUser = await User.findById(req.user._id);
      await updateUserInterests(currentUser, post, isLiked ? -1 : 1);
    } catch (interestErr) {
      console.error('Interest update failed (non-blocking):', interestErr.message);
    }

    res.json({
      success: true,
      liked: !isLiked,
      likes: post.likes.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/posts/:id/repost
// @desc    Repost/Unrepost a post
// @access  Private
router.put('/:id/repost', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author');

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const isReposted = post.reposts.some(id => id.toString() === req.user._id.toString());

    if (isReposted) {
      post.reposts = post.reposts.filter(id => id.toString() !== req.user._id.toString());
    } else {
      post.reposts.push(req.user._id);

      // Create activity for post author
      if (post.author._id.toString() !== req.user._id.toString()) {
        await Activity.create({
          user: post.author._id,
          type: 'repost',
          fromUser: req.user._id,
          post: post._id
        });
      }
    }

    await post.save();

    // Update user interests based on reposted/unreposted post content
    try {
      const currentUser = await User.findById(req.user._id);
      await updateUserInterests(currentUser, post, isReposted ? -2 : 2); // Repost is a stronger signal
    } catch (interestErr) {
      console.error('Interest update failed (non-blocking):', interestErr.message);
    }

    res.json({
      success: true,
      reposted: !isReposted,
      reposts: post.reposts.length
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/posts/:id
// @desc    Delete a post
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    await post.deleteOne();

    res.json({ success: true, message: 'Post deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Helper to format a post document for the frontend
function formatPostForClient(post, currentUserId) {
  return {
    id: post._id,
    author: post.author.name,
    handle: post.author.handle,
    avatar: post.author.avatar,
    verified: post.author.verified,
    content: post.content,
    image: post.image,
    video: post.video,
    location: post.location,
    time: formatTime(post.createdAt),
    likes: post.likes.length,
    replies: post.replies.length,
    reposts: post.reposts.length,
    liked: post.likes.some(id => id.toString() === currentUserId.toString()),
    reposted: post.reposts.some(id => id.toString() === currentUserId.toString()),
    authorId: post.author._id
  };
}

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
