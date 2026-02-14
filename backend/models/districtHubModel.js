const mongoose = require("mongoose");

const DistrictHubSchema = new mongoose.Schema({
  branchId: {
    type: String,
    required: true,
    unique: true
  },
  branchName: {
    type: String,
    required: true
  },
  connectedDistrict:{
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
  operationalStatus: {
    type: String,
    enum: ["Active", "Inactive", "Under Maintenance"],
    default: "Active"
  },
  connectedProvincialHub: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ProvincialHub"
  },
  vehicleIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Vehicle"
  }]
});

module.exports = mongoose.model("DistrictHub", DistrictHubSchema);
