// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const Staff = require('../models/staffModel');
const Rider = require('../models/riderModel');
const Admin = require('../models/adminModel');

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token, authorization denied' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    let user = null;
    let customerId = null; // for customer users

    const role = decoded.role ? decoded.role.toString().toLowerCase() : null;

    if (role === 'admin') {
      user = await Admin.findById(decoded.id).select('-password');
    } else if (role === 'staff') {
      user = await Staff.findById(decoded.id).select('-password');
    } else if (role === 'rider') {
      user = await Rider.findById(decoded.id).select('-password');
    } else {
      user = await User.findById(decoded.id).select('-password');
      if (user) customerId = user.customerId
    }

    if (!user) return res.status(401).json({ message: 'User not found' });

    req.user = {
      ...user.toObject(),
      customerId, // attach customerId for pickups
    };

    next();
  } catch (err) {
    console.error('Auth middleware error:', err);
    return res.status(401).json({ message: 'Token is not valid' });
  }
};

module.exports = protect;
