const { v4: uuidv4 } = require('uuid');
const AddPickup = require('../models/addpickupModel');
const Rider = require('../models/riderModel');
const Route = require('../models/routeModel');
const DistrictToProvince = require('../config/DistrictToProvince');
const ChargeSame = require('../models/deliveryChargeSameModel');
const DistrictHub = require('../models/districtHubModel');
const Vehicle = require('../models/vehicleModel');


// PATCH /api/pickups/assign-vehicle/:orderId
const assignVehicleToPickup = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { vehicleObjectId } = req.body;

    if (!vehicleObjectId) {
      return res.status(400).json({ message: "Vehicle Object ID required" });
    }

    const pickup = await AddPickup.findOne({ orderId });
    if (!pickup) {
      return res.status(404).json({ message: "Pickup not found" });
    }

    const vehicle = await Vehicle.findById(vehicleObjectId);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found" });
    }

    pickup.assignedVehicles.push({
      vehicleId: vehicle.vehicleId,
      vehicleObjectId: vehicle._id,
      vehicleStatus: "In-Transit",
    });

    pickup.status = "In-Transit";
    await pickup.save();

    vehicle.status = "In Use";
    await vehicle.save();

    return res.status(200).json({
      success: true,
      message: "Vehicle assigned successfully",
      pickup,
    });

  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// PATCH /api/pickups/final-warehouse/:orderId
const moveToFinalWarehouse = async (req, res) => {
  try {
    const { orderId } = req.params;

    const pickup = await AddPickup.findOne({ orderId });
    if (!pickup) {
      return res.status(404).json({ message: "Pickup not found" });
    }

    // Optional: allow only certain status transitions
    if (pickup.status !== "In-Transit") {
      return res.status(400).json({
        message: `Cannot move to Final Warehouse. Current status: ${pickup.status}`
      });
    }

    pickup.status = "At Final Warehouse Hub";
    await pickup.save();

    res.status(200).json({
      success: true,
      message: "Pickup status updated to At Final Warehouse Hub",
      pickup
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};





module.exports = {assignVehicleToPickup, moveToFinalWarehouse };