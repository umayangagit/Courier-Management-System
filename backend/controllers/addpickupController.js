const { v4: uuidv4 } = require('uuid');
const AddPickup = require('../models/addpickupModel');
const Rider = require('../models/riderModel');
const Route = require('../models/routeModel');
const DistrictToProvince = require('../config/DistrictToProvince');
const ChargeSame = require('../models/deliveryChargeSameModel');
const DistrictHub = require('../models/districtHubModel');
const Vehicle = require('../models/vehicleModel');

// helper: generate short tracking ID
function generateShortTrackingId() {
  return 'TRK-' + uuidv4().replace(/-/g, '').slice(0, 12);
}

// helper: assign rider to a pickup
const assignRidersToPickups = async (pickup, customerDistrict) => {
  try {
    if (!pickup.orderId) await pickup.save();

    const ridersInDistrict = await Rider.find({ district: customerDistrict });
    if (!ridersInDistrict.length) return null;

    const availableRiders = ridersInDistrict.filter(r => r.status === "Available");
    const inProgressRiders = ridersInDistrict.filter(r => r.status === "In Progress");

    let assignedRider = null;

    if (availableRiders.length > 0) {
      assignedRider = availableRiders[Math.floor(Math.random() * availableRiders.length)];
    } else if (inProgressRiders.length > 0) {
      assignedRider = inProgressRiders.reduce((min, curr) =>
        (curr.activeJobs || 0) < (min.activeJobs || 0) ? curr : min
      );
    }

    if (!assignedRider) return null;

    // ensure assignedPickups exists
    assignedRider.assignedPickups = assignedRider.assignedPickups || [];
    assignedRider.activeJobs = (assignedRider.activeJobs || 0) + 1;

    assignedRider.assignedPickups.push({
      orderId: pickup.orderId,
      pickupObjectId: pickup._id,
      assignedAt: new Date(),
      pickupStatus: "Assigned"
    });

    assignedRider.status = "In Progress";

    // link pickup to rider
    pickup.status = "Assigned";
    pickup.riderObjectId = assignedRider._id;
    pickup.riderId = assignedRider.riderId;

    await assignedRider.save();
    await pickup.save();

    console.log(`Pickup ${pickup.orderId} assigned to rider ${assignedRider.riderId}`);
    return assignedRider;

  } catch (err) {
    console.error("Error assigning rider:", err);
    return null;
  }
};

// helper: calculate delivery charge
const calculateDeliveryCharge = async (customerDistrict, receiverDistrict, quantity = 1) => {
  const customerProvince = DistrictToProvince[customerDistrict];
  const receiverProvince = DistrictToProvince[receiverDistrict];

  if (!customerProvince || !receiverProvince) throw new Error('Invalid district(s)');

  const deliveryChargeSame = await ChargeSame.findOne();
  if (!deliveryChargeSame) throw new Error('Charge config not found');

  if (customerDistrict === receiverDistrict) {
    return deliveryChargeSame.sameDistrict * quantity;
  } else if (customerProvince === receiverProvince) {
    return deliveryChargeSame.sameProvince * quantity;
  } else {
    const route = await Route.findOne({
      fromProvince: customerProvince,
      toProvince: receiverProvince,
      status: 'Active'
    });
    if (!route) throw new Error('No route found');
    return route.deliveryCharge * quantity;
  }
};

// GET delivery charge endpoint
const getDeliveryCharge = async (req, res) => {
  try {
    const { district, quantity } = req.query;
    if (!district) return res.status(400).json({ message: 'District required' });

    const qty = Number(quantity) || 1;
    const amount = await calculateDeliveryCharge(req.user.district, district, qty);

    res.status(200).json({ deliveryCharge: amount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST create pickup
const createPickup = async (req, res) => {
  try {
    const {
      pickupDate,
      pickupTime,
      pickupType,
      receiverName,
      receiverTel,
      district: receiverDistrict,
      receiverAddress,
      receiverEmail,
      quantity,
      paymentMethod
    } = req.body;

    const qty = Number(quantity) || 1;

    const amount = await calculateDeliveryCharge(req.user.district, receiverDistrict, qty);

    const customerProvince = DistrictToProvince[req.user.district];
    const receiverProvince = DistrictToProvince[receiverDistrict];

    // Always try to find a route, even if same province
    let route = await Route.findOne({
      fromProvince: customerProvince,
      toProvince: receiverProvince,
      status: 'Active'
    });

    // If route not found, you can handle same-province pickups separately
    if (!route && customerProvince !== receiverProvince) {
      return res.status(400).json({ message: 'No route found for these provinces' });
    }


    const newPickup = new AddPickup({
      pickupDate,
      pickupTime,
      pickupType,
      receiverName,
      receiverTel,
      district: receiverDistrict,
      province: receiverProvince,
      receiverAddress,
      receiverEmail,
      quantity: qty,
      paymentMethod,
      amount,
      trackingId: generateShortTrackingId(),
      userId: req.user._id,
      customerId: req.user.customerId,
      routeId: route ? route.routeId : null
    });

    await newPickup.save();

    const assignedRider = await assignRidersToPickups(newPickup, req.user.district);

    res.status(201).json({
      message: assignedRider
        ? `Pickup created and assigned to rider ${assignedRider.riderId}`
        : "Pickup created but no rider available in customer's district",
      pickup: newPickup,
      rider: assignedRider || null,
      route: route
    });

  } catch (err) {
    console.error("Error creating pickup:", err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET all pickups
const fetchAllPickups = async (req, res) => {
  try {
    const fetchPickups = await AddPickup.find()
      .populate('userId', 'fullname email nic tele district')
      .exec();

    const hubs = await DistrictHub.find({})
      .populate("vehicleIds", "vehicleId vehicleType registrationNumber status")
      .lean();

    const districtMap = hubs.reduce((acc, hub) => {
      acc[hub.connectedDistrict] = hub;
      return acc;
    }, {});

    const pickupsWithVehicles = fetchPickups.map(pickup => {
      const hub = districtMap[pickup.userId?.district];
      return {
        ...pickup.toObject(),
        relevantVehicles: hub ? hub.vehicleIds : [],
      };
    });

    // 🔥 PAYMENT SUMS
    const totalPayments = await AddPickup.aggregate([
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const paidPayments = await AddPickup.aggregate([
      { $match: { paymentStatus: "Paid" } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    // Compute Awaiting Payments (TOTAL - PAID)
    const awaitingPayments = 
      (totalPayments[0]?.total || 0) - (paidPayments[0]?.total || 0);


    res.status(200).json({
    message: "All pickups fetched",
    data: pickupsWithVehicles,
    totalPayments: totalPayments[0]?.total || 0,
    paidPayments: paidPayments[0]?.total || 0,
    awaitingPayments: awaitingPayments
  });


  } catch (err) {
    res.status(500).json({ message: 'Error fetching pickups', error: err.message });
  }
};


// GET pickup details by orderId
const fetchViewPickup = async (req, res) => {
  try {
    const { orderId } = req.params;

    const pickup = await AddPickup.findOne({ orderId })
      .populate("userId", "fullname email tele district")
      .populate("riderObjectId", "fullname tele district")
      .exec();

    if (!pickup) {
      return res.status(404).json({ message: "Pickup not found" });
    }

    res.status(200).json({
      message: "Pickup details fetched successfully",
      data: pickup,
    });

  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};




const deletePickup = async (req, res) => {
    try {
        const orderId = req.params.orderId;
       

        const deletedPickup = await AddPickup.findOneAndDelete({ orderId: orderId });

        if (!deletedPickup) {
            return res.status(404).json({ message: "order not found" });
        }

        res.status(200).json({ message: `order ID ${orderId} pickup deleted successfully` });
    } catch (error) {
        res.status(500).json({ message: "Error Fetching Pickup", error: error.message });
    }
};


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


const assignRidersForDelivery = async (pickup) => {
  try {
    // Ensure pickup exists and has receiver district
    if (!pickup.district) {
      console.error("Pickup missing receiver district");
      return null;
    }

    const receiverDistrict = pickup.district;

    // Get all riders in receiver's district
    const ridersInDistrict = await Rider.find({ district: receiverDistrict });
    if (!ridersInDistrict.length) return null;

    // Filter available and in-progress riders
    const availableRiders = ridersInDistrict.filter(r => r.status === "Available");
    const inProgressRiders = ridersInDistrict.filter(r => r.status === "In Progress");

    let assignedRider = null;

    // Assign a rider
    if (availableRiders.length > 0) {
      assignedRider = availableRiders[Math.floor(Math.random() * availableRiders.length)];
    } else if (inProgressRiders.length > 0) {
      assignedRider = inProgressRiders.reduce((min, curr) =>
        (curr.activeJobs || 0) < (min.activeJobs || 0) ? curr : min
      );
    }

    if (!assignedRider) return null;

    // Update assigned pickups array and active jobs
    assignedRider.assignedPickups = assignedRider.assignedPickups || [];
    assignedRider.activeJobs = (assignedRider.activeJobs || 0) + 1;

    assignedRider.assignedPickups.push({
      orderId: pickup.orderId,
      pickupObjectId: pickup._id,
      assignedAt: new Date(),
      pickupStatus: "Out For Delivery" // new status for delivery
    });

    assignedRider.status = "In Progress";

    // Update pickup model
    pickup.status = "Out For Delivery"; // main status
    pickup.riderObjectId = assignedRider._id;
    pickup.riderId = assignedRider.riderId;

    await assignedRider.save();
    await pickup.save();

    console.log(`Delivery pickup ${pickup.orderId} assigned to rider ${assignedRider.riderId}`);
    return assignedRider;

  } catch (err) {
    console.error("Error assigning delivery rider:", err);
    return null;
  }
};


const assignDeliveryRiderHandler = async (req, res) => {
  try {
    const { orderId } = req.params;
    const pickup = await AddPickup.findOne({ orderId });
    if (!pickup) return res.status(404).json({ message: "Pickup not found" });

    const assignedRider = await assignRidersForDelivery(pickup);

    if (!assignedRider) {
      return res.status(400).json({ message: "No available rider in receiver's district" });
    }

    res.status(200).json({
      success: true,
      message: `Pickup assigned to rider ${assignedRider.riderId} and is Out for Delivery`,
      pickup,
      rider: assignedRider
    });

  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get one pickup by _id or trackingId
const fetchPickup = async (req, res) => {
  try {
    const id = req.params.id;

    let pickup;

    // If ID is 24-char → treat as MongoDB ObjectId
    if (id.match(/^[0-9a-fA-F]{24}$/)) {
      pickup = await AddPickup.findById(id)
        .populate("userId", "fullname email nic tel")
        .populate("riderObjectId", "fullname tele")
        .populate("assignedVehicles.vehicleObjectId", "vehicleId vehicleType registrationNumber");
    } else {
      // Otherwise treat as trackingId
      pickup = await AddPickup.findOne({ trackingId: id })
        .populate("userId", "fullname email nic tel")
        .populate("riderObjectId", "fullname tele")
        .populate("assignedVehicles.vehicleObjectId", "vehicleId vehicleType registrationNumber");
    }

    if (!pickup) {
      return res.status(404).json({
        success: false,
        message: "Pickup not found",
      });
    }

    res.json({
      success: true,
      data: pickup,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const fetchMyPickups = async (req, res) => {
  try {
    // authMiddleware attaches the user object as a plain object; prefer _id
    const userId = req.user && (req.user._id || req.user.id || req.user);

    if (!userId) {
      return res.status(400).json({ success: false, message: 'User id not found in request' });
    }

    const pickups = await AddPickup.find({ userId })
      .sort({ createdAt: -1 })
      .populate("riderObjectId", "fullname tele")
      .populate("assignedVehicles.vehicleObjectId", "vehicleId vehicleType registrationNumber");

    res.json({
      success: true,
      data: pickups,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};






module.exports = { createPickup, fetchAllPickups, deletePickup, getDeliveryCharge, assignVehicleToPickup, assignDeliveryRiderHandler, fetchPickup, fetchMyPickups, fetchViewPickup };