// controllers/authController.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Staff = require("../models/staffModel");
const User = require("../models/userModel");
const Rider = require("../models/riderModel");
const Admin = require("../models/adminModel");

const login = async (req, res) => {
  const { email, username, employeeId, riderId, password } = req.body; // support both email and username

  try {
    let found = null;
    let foundIn = "";

    // 1. Try finding in users (by email)
    if (email) {
      found = await User.findOne({ email });
      foundIn = "User";
    }

    // 2. If not found in users, try staff
    if (!found && employeeId ) {
      found = await Staff.findOne({ employeeId });
      foundIn = "staff";
    }

    // 3. If not found in staff, try rider
    if (!found &&  riderId) {
      found = await Rider.findOne({ riderId });
      foundIn = "rider";
    }

    // 4. If not found in rider, try admin (by username)
    if (!found && username) {
      found = await Admin.findOne({ username });
      foundIn = "admin";
    }

    if (!found) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // check password
    const isMatch = await bcrypt.compare(password, found.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // role mapping
    const roleMap = {
      user: "Customer",
      staff: "Staff",
      rider: "Rider",
      admin: "Admin",
    };

    const role = found.role || roleMap[foundIn] || "Customer";

    // sign token
   const token = jwt.sign(
      { id: found._id, role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    let userData = { id: found._id, role };

    if (foundIn === "User") {
      userData = {
        ...userData,
        customerId: found.customerId,
        fullname: found.fullname,
        nic: found.nic,
        email: found.email,
        tele: found.tele,
        address: found.address,
        district: found.district,
        // Add other User-specific fields here
      };
    } else if (foundIn === "staff") {
      userData = {
        ...userData,
        employeeId: found.employeeId,
        fullname: found.fullname,
        nic: found.nic,
        email: found.email,
        tele: found.tele,
      };
    } else if (foundIn === "rider") {
      userData = {
        ...userData,
        riderId: found.riderId,
        fullname: found.fullname,
        nic: found.nic,
        vehicleNumber: found.vehicleNumber,
        tele: found.tele,
        activeJobs: found.activeJobs,
        // Add other Rider-specific fields here
      };
    } else if (foundIn === "admin") {
      userData = {
        ...userData,
        username: found.username,
        // Add other Admin-specific fields here
      };
    }

    return res.json({
      token,
      user: userData,
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = { login };
