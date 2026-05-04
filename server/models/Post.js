const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    default: '',
    maxlength: [500, 'Post cannot be more than 500 characters']
  },
  image: {
    type: String,
    default: null
  },
  video: {
    type: String,
    default: null
  },
  location: {
    type: String,
    default: null
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  reposts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  replies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post'
  }],
  parentPost: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    default: null
  },
  isReply: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for like count
postSchema.virtual('likesCount').get(function () {
  return this.likes ? this.likes.length : 0;
});

// Virtual for repost count
postSchema.virtual('repostsCount').get(function () {
  return this.reposts ? this.reposts.length : 0;
});

// Virtual for replies count
postSchema.virtual('repliesCount').get(function () {
  return this.replies ? this.replies.length : 0;
});

module.exports = mongoose.model('Post', postSchema);
