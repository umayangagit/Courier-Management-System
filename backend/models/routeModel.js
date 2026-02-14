const mongoose = require("mongoose");
const Counter = require("./counterModel"); // If you are auto-generating routeId

const routeSchema = new mongoose.Schema({
  routeId: { type: String, unique: true },
  fromProvince: { type: String, required: true, trim: true },
  toProvince: { type: String, required: true, trim: true },
  distanceKm: { type: Number, required: true },
  estimatedTime: { type: String, required: true }, // Example: "2h 15m"
  deliveryCharge: { type: Number},
  assignedVehicles: [
    { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle" }
  ],
  hubs: [
    { type: mongoose.Schema.Types.ObjectId, ref: "ProvincialHub" }
  ],
  status: { type: String, enum: ["Active", "Inactive"], default: "Active" }
}, {
  timestamps: true
});

// Auto-generate routeId (RT001, RT002...)
routeSchema.pre("save", async function (next) {
  if (!this.routeId) {
    const count = await Counter.findOneAndUpdate(
      { id: "routeId" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    this.routeId = `RT${String(count.seq).padStart(3, "0")}`;
  }
  next();
});

module.exports = mongoose.model("Route", routeSchema);
