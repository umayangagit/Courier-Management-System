const mongoose = require("mongoose");

const VehicleSchema = new mongoose.Schema({
  vehicleId: {
    type: String,
    required: true,
    unique: true
  },
  vehicleType: {
    type: String,
    required: true
  },
  registrationNumber: {
    type: String,
    required: true
  },
  driverName: {
    type: String,
    required: true
  },
  driverContact: {
    type: String,
    required: true
  },
  capacity: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ["Available", "In Use", "Under Maintenance"],
    default: "Available"
  },
  assignedHub: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: "assignedHubType"
  },
  assignedHubType: {
    type: String,
    enum: ["ProvincialHub", "DistrictHub"]
  }
});

module.exports = mongoose.model("Vehicle", VehicleSchema);
