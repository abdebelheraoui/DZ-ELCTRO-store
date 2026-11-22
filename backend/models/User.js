// ==========================================
// MONGOOSE MODEL: USER
// ==========================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,       // No two users can have the same email
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
  },
  role: {
    type: String,
    enum: ['user', 'admin'],  // Only these two values allowed
    default: 'user',          // New users are always "user" by default
  },
}, { timestamps: true });

// --- PRE-SAVE HOOK ---
// Why: we hash the password BEFORE saving so we never store plain text
// bcrypt adds a random "salt" making each hash unique even for same passwords
userSchema.pre('save', async function (next) {
  // Only hash if the password field was changed (not on every save)
  if (!this.isModified('password')) return next();

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// --- INSTANCE METHOD ---
// Compare a plain-text password with the stored hash
// Why: we can't "un-hash", so bcrypt compares by hashing the candidate the same way
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
