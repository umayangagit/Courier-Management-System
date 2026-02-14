// models/staffModel.js
const mongoose = require('mongoose');
const Counter = require('./counterModel.js');

const staffSchema = new mongoose.Schema({
  employeeId: { type: String, unique: true },
  fullname: { type: String, required: true },
  nic: { type: String, required: true, unique: true },
  tele: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },  // hashed
  role: { type: String, enum: ['Customer', 'Admin', 'Staff', 'Rider'], default: 'Staff' },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, {
  timestamps: true
});

// Pre-save hook to generate employeeId
staffSchema.pre('save', async function(next) {
  if (this.isNew && this.role === 'Staff') {
    const counter = await Counter.findOneAndUpdate(
      { id: 'staff' },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    this.employeeId = `EMP${counter.seq.toString().padStart(3, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Staff', staffSchema);