const mongoose = require("mongoose");

const ProvincialHubSchema = new mongoose.Schema({
  hubId: {
    type: String,
    required: true,
    unique: true
  },
  hubName: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  manager: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  contactNumber: {
    type: String,
    required: true
  },
  capacity: {
    type: Number,
    default: 0
  },
  operationalStatus: {
    type: String,
    enum: ["Active", "Inactive", "Under Maintenance"],
    default: "Active"
  },
  connectedDistrictBranches: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DistrictHub"
    }
  ],
  vehicleIds: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle"
    }
  ]
});

module.exports = mongoose.model("ProvincialHub", ProvincialHubSchema);
