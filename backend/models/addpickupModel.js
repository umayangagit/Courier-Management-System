// backend/models/addpickupModel.js
const mongoose = require('mongoose');
const Counter = require('./counterModel.js');

const addPickupSchema = new mongoose.Schema({
  pickupDate: { type: Date, required: true },
  pickupTime: { type: String, required: true },
  pickupType: { type: String, required: true },
  receiverName: { type: String, required: true },
  receiverTel: { type: String, required: true },
  district: { type: String, required: true },
  receiverAddress: { type: String, required: true },
  receiverEmail: { type: String, required: true },
  quantity: { type: Number, default: 1 },
  amount: { type: Number, required: true },
  paymentMethod: { type: String, required: true },

  // NEW FIELD
  paymentStatus: {
    type: String,
    enum: ["Paid", "Awaiting"],
    default: "Awaiting"
  },

  trackingId: { type: String, required: true, unique: true },
  orderId: { type: String, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  customerId: { type: String, required: true },
  riderObjectId: { type: mongoose.Schema.Types.ObjectId, ref: "Rider", default: null },
  riderId: { type: String },
  routeId: { type: String, required: true },

  status: {
    type: String,
    enum: [
      'Pending', 'Assigned', 'Picked-Up',
      'At Warehouse Hub', 'In-Transit', 'At Final Warehouse Hub',
      'Out For Delivery', 'Completed', 'Cancelled'
    ],
    default: 'Pending'
  },

  assignedVehicles: [
    {
      vehicleId: { type: String },
      vehicleObjectId: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle" },
      assignedAt: { type: Date, default: Date.now },
      vehicleStatus: {
        type: String,
        enum: ["Available", "In-Transit", "Completed"],
        default: "Available"
      }
    }
  ]

}, { timestamps: true });


// Auto-generate orderId + Set paymentStatus from paymentMethod
addPickupSchema.pre('save', async function (next) {
  if (this.isNew) {

    // SET PAYMENT STATUS
    if (this.paymentMethod === "Sender Pays") {
      this.paymentStatus = "Paid";
    } else if (this.paymentMethod === "Cash on Delivery") {
      this.paymentStatus = "Awaiting";
    }

    try {
      const year = new Date().getFullYear().toString().slice(-2);
      const counter = await Counter.findOneAndUpdate(
        { id: 'order' },
        { $inc: { seq: 1 } },
        { new: true, upsert: true }
      );

      const paddedSeq = counter.seq.toString().padStart(7, '0');
      this.orderId = `ORD${year}${paddedSeq}`;
      next();
    } catch (err) {
      next(err);
    }

  } else {
    next();
  }
});

module.exports = mongoose.model('AddPickup', addPickupSchema);
