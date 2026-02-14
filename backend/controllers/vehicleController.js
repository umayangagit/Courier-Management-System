const Vehicle = require("../models/vehicleModel");
const ProvincialHub = require("../models/provincialHubModel");
const DistrictHub = require("../models/districtHubModel");

// ✅ Create
exports.createVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.create(req.body);
    res.status(201).json({
      message: "Vehicle added successfully",
      data: vehicle,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// ✅ Get All
exports.getAllVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find().populate("assignedHub", "hubId hubName branchId branchName");
    res.status(200).json(vehicles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Get By ID
exports.getVehicleById = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate("assignedHub", "hubName branchName");
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }
    res.status(200).json(vehicle);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Update
exports.updateVehicle = async (req, res) => {
  try {
    const updatedVehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedVehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }
    res.status(200).json({
      message: "Vehicle updated successfully",
      data: updatedVehicle,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// ✅ Delete
exports.deleteVehicle = async (req, res) => {
  try {
    const deletedVehicle = await Vehicle.findByIdAndDelete(req.params.id);
    if (!deletedVehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }
    res.status(200).json({ message: "Vehicle deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// ✅ Get both Provincial + District Hubs
exports.getAllBothHubs = async (req, res) => {
 try {
    const provincialHubs = await ProvincialHub.find({}, "hubName");
    const districtHubs = await DistrictHub.find({}, "branchName");

    const allHubs = [
      ...provincialHubs.map((hub) => ({
        _id: hub._id,
        name: hub.hubName,
        type: "ProvincialHub",
      })),
      ...districtHubs.map((hub) => ({
        _id: hub._id,
        name: hub.branchName,
        type: "DistrictHub",
      })),
    ];

    res.status(200).json(allHubs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get all vehicles with assigned hubId
// Get all vehicles with assigned hub details
exports.getVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find()
      .populate({
        path: "assignedHub",
        select: "hubId branchId -_id", // include both possible ids
      });

    // normalize the hub ID field for frontend
    const result = vehicles.map(v => ({
      ...v.toObject(),
      hubId: v.assignedHub
        ? v.assignedHub.hubId || v.assignedHub.branchId
        : null
    }));

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

