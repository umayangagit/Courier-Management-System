const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  username: { 
    type: String, 
    required: true, 
    unique: true, 
    trim: true 
  },
  password: { 
    type: String, 
    required: true 
  },role: { type: String, enum: ['Customer', 'Admin', 'Staff', 'Rider'], default: 'Admin' }
}, { 
  timestamps: true // adds createdAt and updatedAt
});

module.exports = mongoose.model('Admin', adminSchema);
