const ProvincialHub = require("../models/provincialHubModel");

// ✅ Create a new Provincial Hub
exports.createHub = async (req, res) => {
  try {
    const newHub = await ProvincialHub.create(req.body);
    res.status(201).json({
      message: "Provincial Hub created successfully",
      data: newHub,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// ✅ Get all Provincial Hubs
exports.getAllHubs = async (req, res) => {
  try {
    const hubs = await ProvincialHub.find()
      .populate("connectedDistrictBranches", "branchId branchName")
      .populate("vehicleIds", "vehicleId vehicleType");
    res.status(200).json(hubs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Get a single Provincial Hub by ID
exports.getHubById = async (req, res) => {
  try {
    const hub = await ProvincialHub.findById(req.params.id)
      .populate("connectedDistrictBranches", "branchId branchName")
      .populate("vehicleIds", "vehicleId vehicleType");

    if (!hub) {
      return res.status(404).json({ message: "Hub not found" });
    }

    res.status(200).json(hub);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Update Provincial Hub
exports.updateHub = async (req, res) => {
  try {
    const updatedHub = await ProvincialHub.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updatedHub) {
      return res.status(404).json({ message: "Hub not found" });
    }

    res.status(200).json({
      message: "Provincial Hub updated successfully",
      data: updatedHub,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// ✅ Delete Provincial Hub
exports.deleteHub = async (req, res) => {
  try {
    const deletedHub = await ProvincialHub.findByIdAndDelete(req.params.id);

    if (!deletedHub) {
      return res.status(404).json({ message: "Hub not found" });
    }

    res.status(200).json({ message: "Provincial Hub deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
