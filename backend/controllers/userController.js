// controllers/userController.js
const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const AddPickup = require('../models/addpickupModel');
const DistrictToProvince = require('../config/DistrictToProvince');

const registerUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { fullname, nic, tele, email, district, address, password, cpassword } = req.body;

  // optional confirm password validation if passed from frontend
  if (cpassword !== undefined && password !== cpassword) {
    return res.status(400).json({ message: 'Passwords do not match' });
  }

  try {
    // check existing email or NIC
    const existing = await User.findOne({ $or: [{ email }, { nic }] });
    if (existing) return res.status(400).json({ message: 'Email or NIC already in use' });

    const province = DistrictToProvince[district];

    if (!province) {
      return res.status(400).json({ message: 'Invalid district selected' });
    }

    // hash password
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = await User.create({
      fullname,
      nic,
      tele,
      email,
      district,
      province,
      address,
      password: hashed
    });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      token,
      user: {
        id: user._id,
        fullname: user.fullname,
        email: user.email,
        nic: user.nic
      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};

const fetchAllCustomers = async (req,res) => {
    try{
        const fetchCustomers = await User.find();
        res.status(201).json({message:"All the Customers fetched", data:fetchCustomers});
    }
    catch (error){
        res.status(500).json({message:"Error Fetching Pickups", error:error.message});
    }
}

const deleteCustomer = async (req, res) => {
    try {
        const customerId = req.params.customerId;
       

        const deletedCustomer = await User.findOneAndDelete({ customerId: customerId });

        if (!deletedCustomer) {
            return res.status(404).json({ message: "Customer not found" });
        }

        res.status(200).json({ message: `Customer ID ${customerId} Customer deleted successfully` });
    } catch (error) {
        res.status(500).json({ message: "Error Deleting Customer", error: error.message });
    }
};

const updateCustomer = async (req,res) => {
    try{
        let customerId = req.params.customerId;

        const updateACustomer = await User.findOneAndUpdate({customerId}, req.body,{ new: true, runValidators:true});
        res.status(201).json({message:`Customer ID ${customerId} Customer Updated Successfully`, data:updateACustomer});
    }
    catch (error){
        res.status(500).json({message:`Error Updating Customer`,error:error.message});
    }
};

const getCustomerPickups = async (req, res) => {
    try {
        const customerId = req.params.customerId;

        const pickups = await AddPickup.find({ customerId })
            .populate("userId", "fullname email nic tele");

        res.status(200).json({ message: "Customer pickups fetched", data: pickups });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};



module.exports = { registerUser, fetchAllCustomers, deleteCustomer, updateCustomer, getCustomerPickups };