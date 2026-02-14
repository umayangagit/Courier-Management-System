const DistrictHub = require("../models/districtHubModel");

// ✅ Create
exports.createDistrictHub = async (req, res) => {
  try {
    const newBranch = await DistrictHub.create(req.body);
    res.status(201).json({
      message: "District Hub created successfully",
      data: newBranch,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// ✅ Get All
exports.getAllDistrictHubs = async (req, res) => {
  try {
    const branches = await DistrictHub.find()
      .populate("connectedProvincialHub", "hubId hubName")
      .populate("vehicleIds", "vehicleId vehicleType");
    res.status(200).json(branches);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Get By ID
exports.getDistrictHubById = async (req, res) => {
  try {
    const branch = await DistrictHub.findById(req.params.id)
      .populate("connectedProvincialHub", "hubId hubName")
      .populate("vehicleIds", "vehicleId vehicleType");

    if (!branch) {
      return res.status(404).json({ message: "District Hub not found" });
    }

    res.status(200).json(branch);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// ✅ Update
exports.updateDistrictHub = async (req, res) => {
  try {
    const updatedBranch = await DistrictHub.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updatedBranch) {
      return res.status(404).json({ message: "District Hub not found" });
    }

    res.status(200).json({
      message: "District Hub updated successfully",
      data: updatedBranch,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// ✅ Delete
exports.deleteDistrictHub = async (req, res) => {
  try {
    const deletedBranch = await DistrictHub.findByIdAndDelete(req.params.id);
    if (!deletedBranch) {
      return res.status(404).json({ message: "District Hub not found" });
    }
    res.status(200).json({ message: "District Hub deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
