// models/riderModel.js
const mongoose = require('mongoose');
const Counter = require('./counterModel.js');

const riderSchema = new mongoose.Schema({
  riderId: { type: String, unique: true },
  fullname: { type: String, required: true },
  nic: { type: String, required: true, unique: true },
  district: { type: String, required: true },
  tele: { type: String, required: true },
  vehicleNumber: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['Customer', 'Admin', 'Staff', 'Rider'], default: 'Rider' },
  status: { type: String, enum: ['Available', 'In Progress'], default: 'Available' },
  activeJobs: { type: Number, default: 0 },

  // 🆕 store assigned pickup order IDs
 assignedPickups: [
  {
    orderId: { type: String },
    pickupObjectId: { type: mongoose.Schema.Types.ObjectId, ref: "AddPickup" },
    assignedAt: { type: Date, default: Date.now },
    pickupStatus: {
      type: String,
      enum: ["Assigned", "Picked-Up", "Out For Delivery", "Completed", "Cancelled"],
      default: "Assigned"
    }
  }
]
}, { timestamps: true });

// Pre-save hook to generate riderId
riderSchema.pre('save', async function(next) {
  if (this.isNew && this.role === 'Rider') {
    const counter = await Counter.findOneAndUpdate(
      { id: 'rider' },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    this.riderId = `RID${counter.seq.toString().padStart(3, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Rider', riderSchema);
