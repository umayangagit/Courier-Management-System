// models/User.js
const mongoose = require('mongoose');
const Counter = require('./counterModel.js');

const userSchema = new mongoose.Schema({
  customerId: { type: String, unique: true },  // new field for ID
  fullname: { type: String, required: true },
  nic: { type: String, required: true, unique: true },
  tele: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  district: { type: String, required: true },
  province: { type: String, required: true },
  address: { type: String, required: true },
  password: { type: String, required: true },  // hashed
  role: { type: String, enum: ['Customer', 'Admin', 'Staff', 'Rider'], default: 'Customer' },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, {
  timestamps: true
});

// Pre-save hook to generate customerId
userSchema.pre('save', async function(next) {
  if (this.isNew && this.role === 'Customer') {
    const counter = await Counter.findOneAndUpdate(
      { id: 'customer' },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    this.customerId = `CUS${counter.seq.toString().padStart(3, '0')}`;
  }
  next();
});

module.exports = mongoose.model('User', userSchema);