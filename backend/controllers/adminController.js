// controllers/staffController.js
const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/adminModel');

const registerAdmin = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { username, password, cpassword } = req.body;

  if (cpassword !== undefined && password !== cpassword) {
    return res.status(400).json({ message: 'Passwords do not match' });
  }

  try {
    // check existing email or NIC
    const existing = await Admin.findOne({ username });
    if (existing) return res.status(400).json({ message: 'Username already in use' });

    // hash password
    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const admin = await Admin.create({
      username,
      password: hashed
    });

    const token = jwt.sign({ id: admin._id, role: 'Admin' }, process.env.JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      token,
      rider: {
        id: admin._id,
        username: admin.username,

      }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Server error' });
  }
};



module.exports = { registerAdmin };