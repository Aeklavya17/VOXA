// const mongoose = require('mongoose');
// const bcrypt = require('bcryptjs');

// const userSchema = new mongoose.Schema({
//   name: {
//     type: String,
//     required: [true, 'Please add a name'],
//     trim: true,
//     maxlength: [50, 'Name cannot be more than 50 characters']
//   },
//   handle: {
//     type: String,
//     required: [true, 'Please add a handle'],
//     unique: true,
//     trim: true,
//     lowercase: true,
//     match: [/^@?[a-zA-Z0-9_]+$/, 'Handle can only contain letters, numbers and underscores']
//   },
//   email: {
//     type: String,
//     required: [true, 'Please add an email'],
//     unique: true,
//     lowercase: true,
//     match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please add a valid email']
//   },
//   password: {
//     type: String,
//     required: [true, 'Please add a password'],
//     minlength: 6,
//     select: false
//   },
//   avatar: {
//     type: String,
//     default: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop'
//   },
//   bio: {
//     type: String,
//     maxlength: [160, 'Bio cannot be more than 160 characters'],
//     default: ''
//   },
//   verified: {
//     type: Boolean,
//     default: false
//   },
//   followers: [{
//     type: mongoose.Schema.Types.ObjectId,
//     ref: 'User'
//   }],
//   following: [{
//     type: mongoose.Schema.Types.ObjectId,
//     ref: 'User'
//   }],
//   isPrivate: {
//     type: Boolean,
//     default: false
//   },
//   notifications: {
//     type: Boolean,
//     default: true
//   },
//   darkMode: {
//     type: Boolean,
//     default: true
//   }
// }, {
//   timestamps: true
// });

// // Encrypt password before saving
// userSchema.pre('save', async function(next) {
//   if (!this.isModified('password')) {
//     next();
//   }
//   const salt = await bcrypt.genSalt(10);
//   this.password = await bcrypt.hash(this.password, salt);
// });

// // Match password
// userSchema.methods.matchPassword = async function(enteredPassword) {
//   return await bcrypt.compare(enteredPassword, this.password);
// };

// // Format handle with @
// userSchema.pre('save', function(next) {
//   if (this.handle && !this.handle.startsWith('@')) {
//     this.handle = '@' + this.handle;
//   }
//   next();
// });

// module.exports = mongoose.model('User', userSchema);

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  handle: {
    type: String,
    required: [true, 'Please add a handle'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^@?[a-zA-Z0-9_]+$/, 'Handle can only contain letters, numbers and underscores']
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please add a valid email']
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6,
    select: false
  },
  avatar: {
    type: String,
    default: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop'
  },
  bio: {
    type: String,
    maxlength: [160, 'Bio cannot be more than 160 characters'],
    default: ''
  },
  verified: {
    type: Boolean,
    default: false
  },
  followers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  following: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isPrivate: {
    type: Boolean,
    default: false
  },
  notifications: {
    type: Boolean,
    default: true
  },
  darkMode: {
    type: Boolean,
    default: true
  },
  interests: {
    type: Map,
    of: Number,
    default: new Map()
  }
}, {
  timestamps: true
});


// ✅ Pre-save hook (combined, modern style)
userSchema.pre('save', async function () {
  // Format handle with @
  if (this.handle && !this.handle.startsWith('@')) {
    this.handle = '@' + this.handle;
  }

  // Hash password only if modified
  if (!this.isModified('password')) return;

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});


// ✅ Match password method
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};


module.exports = mongoose.model('User', userSchema);