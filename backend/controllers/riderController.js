// controllers/staffController.js
const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Rider = require('../models/riderModel');
const AddPickup = require('../models/addpickupModel');
const DistrictToProvince = require('../config/DistrictToProvince');

const registerRider = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { fullname, nic, district, tele, vehicleNumber, password, cpassword } = req.body;

  if (cpassword !== undefined && password !== cpassword) {
    return res.status(400).json({ message: 'Passwords do not match' });
  }

  try {
    // check existing district or NIC
    const existing = await Rider.findOne({ nic });
    if (existing) return res.status(400).json({ message: 'NIC already in use' });

    const province = DistrictToProvince[district];
    
    if (!province) {
      return res.status(400).json({ message: 'Invalid district selected' });
    }

    // hash password
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const rider = await Rider.create({
      fullname,
      nic,
      district,
      province,
      tele,
      vehicleNumber,
      password: hashed
    });

    const token = jwt.sign({ id: rider._id, role: 'Rider' }, process.env.JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      token,
      rider: {
        id: rider._id,
        fullname: rider.fullname,
        district: rider.district,
        nic: rider.nic,
        riderId: rider.riderId
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

const fetchAllRiders = async (req,res) => {
    try{
        const fetchRiders = await Rider.find();
        res.status(201).json({message:"All the Riders fetched", data:fetchRiders});
    }
    catch (error){
        res.status(500).json({message:"Error Fetching Riders", error:error.message});
    }
}

const deleteRider = async (req, res) => {
    try {
        const riderId = req.params.riderId;
       

        const deletedRider = await Rider.findOneAndDelete({ riderId: riderId });

        if (!deletedRider) {
            return res.status(404).json({ message: "Rider not found" });
        }

        res.status(200).json({ message: `Rider ID ${riderId} Rider deleted successfully` });
    } catch (error) {
        res.status(500).json({ message: "Error Fetching Rider", error: error.message });
    }
};

const updateRider = async (req,res) => {
    try{
        let riderId = req.params.riderId;

        const updateARider = await Rider.findOneAndUpdate({riderId}, req.body,{ new: true, runValidators:true});
        res.status(201).json({message:`Rider ID ${riderId} Rider Updated Successfully`, data:updateARider});
    }
    catch (error){
        res.status(500).json({message:`Error Updating Rider`,error:error.message});
    }
}


const getRiderPickups = async (req, res) => {
  try {
    const riderId = req.params.riderId;

    // 1️⃣ Fetch rider & assigned pickups
    const rider = await Rider.findOne({ riderId });
    if (!rider) {
      return res.status(404).json({ message: "Rider not found" });
    }

    // 2️⃣ Fetch pickups only Assigned or Picked-Up
    const pickups = await AddPickup.find({
      riderId,
      status: { $in: ["Assigned", "Picked-Up", "At Warehouse Hub", "In-Transit","Out For Delivery", "Completed", "Cancelled" ] }
    })
      .populate("userId", "fullname tele address")
      .select("orderId pickupDate pickupTime userId receiverAddress receiverTel status");

    // 3️⃣ Merge pickupStatus from Rider model
    const result = pickups.map(pickup => {
      const match = rider.assignedPickups.find(a => a.orderId === pickup.orderId);

      return {
        ...pickup._doc,
        pickupStatus: match ? match.pickupStatus : pickup.status
      };
    });

    return res.status(200).json({
      message: "Assigned pickups fetched",
      data: result
    });

  } catch (error) {
    console.error("Error fetching rider pickups:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


// PATCH /api/rider/pickups/status/:orderId
// PATCH /api/rider/pickups/status/:orderId
const updatePickupStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    // Allow all valid statuses
    if (!["Picked-Up", "Cancelled", "At Warehouse Hub", "Out For Delivery", "Completed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status update" });
    }

    const pickup = await AddPickup.findOne({ orderId });
    if (!pickup) return res.status(404).json({ message: "Pickup not found" });

    const rider = await Rider.findOne({ riderId: pickup.riderId });
    if (!rider) return res.status(404).json({ message: "Rider not found" });

    const jobIndex = rider.assignedPickups.findIndex(p => p.orderId === orderId);
    const job = jobIndex !== -1 ? rider.assignedPickups[jobIndex] : null;

    // ============================
    // 1. PICKED-UP
    // ============================
    if (status === "Picked-Up") {

      await AddPickup.updateOne({ orderId }, { $set: { status: "Picked-Up" } });

      if (job) job.pickupStatus = "Picked-Up";

      rider.markModified("assignedPickups");
      await rider.save();

      return res.status(200).json({ message: `Pickup ${orderId} marked as Picked-Up` });
    }

    // ============================
    // 2. OUT FOR DELIVERY (normal process)
    // ============================
    if (status === "Out For Delivery") {

      await AddPickup.updateOne({ orderId }, { $set: { status: "Out For Delivery" } });

      if (job) job.pickupStatus = "Out For Delivery";

      rider.markModified("assignedPickups");
      await rider.save();

      return res.status(200).json({ message: `Pickup ${orderId} is Out For Delivery` });
    }

    // ============================
    // 3. HANDOVER → COMPLETED
    // ============================
    if (status === "Completed") {

      await AddPickup.updateOne({ orderId }, { $set: { status: "Completed" } });

      if (job) job.pickupStatus = "Completed";

      // Reduce active jobs
      rider.activeJobs = Math.max(0, (rider.activeJobs || 0) - 1);
      rider.status = rider.activeJobs === 0 ? "Available" : "In Progress";

      rider.markModified("assignedPickups");
      await rider.save();

      return res.status(200).json({ message: `Pickup ${orderId} marked as Completed` });
    }

    // ============================
    // 4. AT WAREHOUSE HUB
    // ============================
    if (status === "At Warehouse Hub") {

      await AddPickup.updateOne({ orderId }, { $set: { status: "At Warehouse Hub" } });

      if (job) job.pickupStatus = "Completed";

      rider.activeJobs = Math.max(0, (rider.activeJobs || 0) - 1);
      rider.status = rider.activeJobs === 0 ? "Available" : "In Progress";

      rider.markModified("assignedPickups");
      await rider.save();

      return res.status(200).json({ message: `Pickup delivered to Warehouse Hub` });
    }

    // ============================
    // 5. CANCELLED
    // ============================
    if (status === "Cancelled") {

      await AddPickup.updateOne({ orderId }, { $set: { status: "Cancelled" } });

      if (job) job.pickupStatus = "Cancelled";

      rider.activeJobs = Math.max(0, (rider.activeJobs || 0) - 1);
      rider.status = rider.activeJobs === 0 ? "Available" : "In Progress";

      rider.markModified("assignedPickups");
      await rider.save();

      return res.status(200).json({ message: "Pickup Cancelled" });
    }

  } catch (error) {
    console.error("Error updating pickup status:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


module.exports = { registerRider, fetchAllRiders, deleteRider, updateRider, getRiderPickups, updatePickupStatus };