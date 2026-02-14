// controllers/staffController.js
const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Staff = require('../models/staffModel');

const registerStaff = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { fullname, nic, tele, email, password, cpassword } = req.body;

  if (cpassword !== undefined && password !== cpassword) {
    return res.status(400).json({ message: 'Passwords do not match' });
  }

  try {
    // check existing email or NIC
    const existing = await Staff.findOne({ nic });
    if (existing) return res.status(400).json({ message: 'NIC already in use' });

    // hash password
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const staff = await Staff.create({
      fullname,
      nic,
      tele,
      email,
      password: hashed
    });

    const token = jwt.sign({ id: staff._id, role: 'Staff' }, process.env.JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      token,
      staff: {
        id: staff._id,
        fullname: staff.fullname,
        email: staff.email,
        nic: staff.nic,
        employeeId: staff.employeeId
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

const fetchAllStaffs = async (req,res) => {
    try{
        const fetchStaffs = await Staff.find();
        res.status(201).json({message:"All the Staffss fetched", data:fetchStaffs});
    }
    catch (error){
        res.status(500).json({message:"Error Fetching Pickups", error:error.message});
    }
}

const deleteStaff = async (req, res) => {
    try {
        const employeeId = req.params.employeeId;
       

        const deletedStaff = await Staff.findOneAndDelete({ employeeId: employeeId });

        if (!deletedStaff) {
            return res.status(404).json({ message: "Staff not found" });
        }

        res.status(200).json({ message: `Employee ID ${riderId} Staff deleted successfully` });
    } catch (error) {
        res.status(500).json({ message: "Error Fetching Staff", error: error.message });
    }
};

const updateStaff = async (req,res) => {
    try{
        let employeeId = req.params.employeeId;

        const updateAStaff = await Staff.findOneAndUpdate({employeeId}, req.body,{ new: true, runValidators:true});
        res.status(201).json({message:`Employee ID ${employeeId} Staff Updated Successfully`, data:updateAStaff});
    }
    catch (error){
        res.status(500).json({message:`Error Updating Staff`,error:error.message});
    }
}

module.exports = { registerStaff, fetchAllStaffs, deleteStaff, updateStaff };