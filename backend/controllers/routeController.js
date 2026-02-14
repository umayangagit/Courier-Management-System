const Route = require("../models/routeModel");

// Create Route
exports.createRoute = async (req, res) => {
  try {
    const route = new Route(req.body);
    const savedRoute = await route.save();

    res.status(201).json({
      success: true,
      message: "Route created successfully",
      data: savedRoute
    });
  } catch (error) {
    console.error("Create Route Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get all routes
exports.getAllRoutes = async (req, res) => {
  try {
    const routes = await Route.find()
      .populate("assignedVehicles")
      .populate("hubs");

    res.status(200).json({
      success: true,
      data: routes
    });
  } catch (error) {
    console.error("Get All Routes Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get route by ID
exports.getRouteById = async (req, res) => {
  try {
    const id = req.params.id;

    const route = await Route.findById(id)
      .populate("assignedVehicles")
      .populate("hubs");

    if (!route) {
      return res.status(404).json({ success: false, message: "Route not found" });
    }

    res.status(200).json({
      success: true,
      data: route
    });
  } catch (error) {
    console.error("Get Single Route Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Update route
exports.updateRoute = async (req, res) => {
  try {
    const id = req.params.id;

    const updatedRoute = await Route.findByIdAndUpdate(id, req.body, {
      new: true
    })
      .populate("assignedVehicles")
      .populate("hubs");

    if (!updatedRoute) {
      return res.status(404).json({ success: false, message: "Route not found" });
    }

    res.status(200).json({
      success: true,
      message: "Route updated successfully",
      data: updatedRoute
    });
  } catch (error) {
    console.error("Update Route Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Delete route
exports.deleteRoute = async (req, res) => {
  try {
    const id = req.params.id;

    const route = await Route.findByIdAndDelete(id);

    if (!route) {
      return res.status(404).json({ success: false, message: "Route not found" });
    }

    res.status(200).json({
      success: true,
      message: "Route deleted successfully"
    });
  } catch (error) {
    console.error("Delete Route Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Assign vehicles to route
exports.assignVehicles = async (req, res) => {
  try {
    const { routeId, vehicleIds } = req.body;

    const updated = await Route.findByIdAndUpdate(
      routeId,
      { $addToSet: { assignedVehicles: { $each: vehicleIds } } },
      { new: true }
    ).populate("assignedVehicles");

    res.status(200).json({
      success: true,
      message: "Vehicles assigned successfully",
      data: updated
    });
  } catch (error) {
    console.error("Assign Vehicles Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Add hubs to route
exports.addHubs = async (req, res) => {
  try {
    const { routeId, hubIds } = req.body;

    const updated = await Route.findByIdAndUpdate(
      routeId,
      { $addToSet: { hubs: { $each: hubIds } } },
      { new: true }
    ).populate("hubs");

    res.status(200).json({
      success: true,
      message: "Hubs added successfully",
      data: updated
    });
  } catch (error) {
    console.error("Add Hubs Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Remove hub
exports.removeHub = async (req, res) => {
  try {
    const { routeId, hubId } = req.body;

    const updated = await Route.findByIdAndUpdate(
      routeId,
      { $pull: { hubs: hubId } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Hub removed successfully",
      data: updated
    });
  } catch (error) {
    console.error("Remove Hub Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
