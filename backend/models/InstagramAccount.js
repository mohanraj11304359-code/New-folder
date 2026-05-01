const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const instagramAccountSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  encryptedPassword: {
    type: String,
    required: true
  },
  proxy: {
    ip: String,
    port: Number,
    username: String,
    password: String,
    type: { type: String, enum: ['http', 'https', 'socks5'], default: 'http' }
  },
  userAgent: {
    type: String,
    default: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
  },
  lastActionTime: {
    type: Date,
    default: Date.now
  },
  nextActionTime: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['active', 'banned', 'rate_limited', 'inactive'],
    default: 'active'
  },
  actionsPerformed: {
    type: Number,
    default: 0
  },
  dailyLimit: {
    type: Number,
    default: 10
  },
  failedAttempts: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for efficient queries
instagramAccountSchema.index({ status: 1, nextActionTime: 1 });
instagramAccountSchema.index({ username: 1 }, { unique: true });

// Hash password before saving
instagramAccountSchema.pre('save', async function(next) {
  if (this.isModified('password') || this.isNew) {
    this.encryptedPassword = await bcrypt.hash(this.password, 10);
  }
  next();
});

// Method to verify password
instagramAccountSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.encryptedPassword);
};

// Method to check if account can perform action
instagramAccountSchema.methods.canPerformAction = function() {
  if (this.status !== 'active') return false;
  if (this.nextActionTime > new Date()) return false;
  if (this.actionsPerformed >= this.dailyLimit) return false;
  return true;
};

// Method to update after action
instagramAccountSchema.methods.updateAfterAction = function(success = true) {
  this.lastActionTime = new Date();
  this.nextActionTime = new Date(Date.now() + 60 * 60 * 1000); // 1 hour delay
  this.actionsPerformed += 1;

  if (!success) {
    this.failedAttempts += 1;
    if (this.failedAttempts >= 3) {
      this.status = 'rate_limited';
    }
  } else {
    this.failedAttempts = 0;
  }

  this.updatedAt = new Date();
};

module.exports = mongoose.model('InstagramAccount', instagramAccountSchema);
