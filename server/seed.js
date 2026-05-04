const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/voxa';

// User schema (inline to avoid path issues)
const userSchema = new mongoose.Schema({
  name: String,
  handle: { type: String, unique: true },
  email: { type: String, unique: true },
  password: { type: String, select: false },
  avatar: String,
  bio: String,
  verified: { type: Boolean, default: false },
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isPrivate: { type: Boolean, default: false },
  notifications: { type: Boolean, default: true },
  darkMode: { type: Boolean, default: true }
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

// Post schema
const postSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  image: String,
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  reposts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  replies: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Post' }],
  parentPost: { type: mongoose.Schema.Types.ObjectId, ref: 'Post' },
  isReply: { type: Boolean, default: false }
}, { timestamps: true });

const Post = mongoose.model('Post', postSchema);

// Sample users data
const users = [
  {
    name: 'Sarah Chen',
    handle: '@sarahchen',
    email: 'sarah@example.com',
    password: 'password123',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop',
    bio: 'Product Designer at Figma. Coffee addict.',
    verified: true
  },
  {
    name: 'Alex Rivera',
    handle: '@alexrivera',
    email: 'alex@example.com',
    password: 'password123',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
    bio: 'Senior Engineer. Building the future.',
    verified: true
  },
  {
    name: 'Maya Johnson',
    handle: '@mayaj',
    email: 'maya@example.com',
    password: 'password123',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop',
    bio: 'Creative director. Visual storyteller.',
    verified: false
  },
  {
    name: 'David Park',
    handle: '@davidpark',
    email: 'david@example.com',
    password: 'password123',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop',
    bio: 'Founder & CEO. Tech enthusiast.',
    verified: true
  },
  {
    name: 'Emma Wilson',
    handle: '@emmawilson',
    email: 'emma@example.com',
    password: 'password123',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop',
    bio: 'Frontend developer. CSS wizard.',
    verified: false
  },
  {
    name: 'James Miller',
    handle: '@jamesmiller',
    email: 'james@example.com',
    password: 'password123',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop',
    bio: 'Tech journalist. Covering startups.',
    verified: true
  },
  {
    name: 'Olivia Brown',
    handle: '@oliviab',
    email: 'olivia@example.com',
    password: 'password123',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop',
    bio: 'UX researcher. Human-centered design.',
    verified: false
  }
];

// Sample posts data
const posts = [
  {
    content: "Just shipped a new feature that I've been working on for weeks. The feeling of seeing your code go live never gets old.",
    userIndex: 0
  },
  {
    content: "Hot take: The best code is the code you don't have to write.\n\nSimplicity > Complexity, every single time.",
    userIndex: 1
  },
  {
    content: 'Morning coffee and code. Name a better duo.',
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&h=400&fit=crop',
    userIndex: 2
  },
  {
    content: 'Just hit 10k followers on here. Thank you all for the support! This community has been incredible for my growth as a developer.',
    userIndex: 3
  },
  {
    content: 'Unpopular opinion: CSS is actually fun once you understand flexbox and grid.',
    userIndex: 4
  },
  {
    content: 'Just discovered a game-changing VS Code extension. Thread coming soon with my top 10 picks for productivity.',
    userIndex: 5
  },
  {
    content: "User research tip: The best insights come from watching users, not asking them. People often say one thing and do another.",
    userIndex: 6
  },
  {
    content: 'Building in public is scary but so rewarding. Just launched my side project after 3 months of work!',
    userIndex: 0
  },
  {
    content: 'The best time to start learning to code was 10 years ago. The second best time is now.',
    userIndex: 1
  },
  {
    content: 'Design systems are like gardens - they need constant care and attention to thrive.',
    userIndex: 2
  }
];

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Post.deleteMany({});

    // Create users
    console.log('Creating users...');
    const createdUsers = [];
    
    for (const userData of users) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(userData.password, salt);
      
      const user = await User.create({
        ...userData,
        password: hashedPassword
      });
      createdUsers.push(user);
      console.log(`Created user: ${user.name} (${user.handle})`);
    }

    // Add some followers/following relationships
    console.log('Creating follow relationships...');
    for (let i = 0; i < createdUsers.length; i++) {
      const user = createdUsers[i];
      const toFollow = createdUsers.filter((_, idx) => idx !== i).slice(0, 3);
      
      for (const followUser of toFollow) {
        user.following.push(followUser._id);
        followUser.followers.push(user._id);
      }
      await user.save();
    }

    // Save updated follower counts
    for (const user of createdUsers) {
      await user.save();
    }

    // Create posts
    console.log('Creating posts...');
    for (const postData of posts) {
      const author = createdUsers[postData.userIndex];
      const post = await Post.create({
        author: author._id,
        content: postData.content,
        image: postData.image || null
      });
      console.log(`Created post by ${author.name}: "${postData.content.substring(0, 40)}..."`);

      // Add some random likes
      const likers = createdUsers.filter((_, idx) => idx !== postData.userIndex).slice(0, Math.floor(Math.random() * 4) + 1);
      for (const liker of likers) {
        post.likes.push(liker._id);
      }
      await post.save();
    }

    console.log('\n--- Seed Complete ---');
    console.log(`Created ${createdUsers.length} users`);
    console.log(`Created ${posts.length} posts`);
    console.log('\nYou can now login with any of these accounts:');
    console.log('Email: sarah@example.com, Password: password123');
    console.log('Email: alex@example.com, Password: password123');
    console.log('(and other users with same password)\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
