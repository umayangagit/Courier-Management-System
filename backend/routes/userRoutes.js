// routes/userRoutes.js
const express = require('express');
const { body } = require('express-validator');
const { registerUser, fetchAllCustomers, deleteCustomer, updateCustomer, getCustomerPickups } = require('../controllers/userController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('fullname').trim().notEmpty().withMessage('Full name is required'),
    body('nic').trim().notEmpty().withMessage('NIC is required'),
    body('tele').trim().notEmpty().withMessage('Telephone is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('district').trim().notEmpty().withMessage('District is required'),
    body('address').trim().notEmpty().withMessage('Address is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    // cpassword not required here; if passed it's checked in controller
  ],
  registerUser
);

router.get('/customerdetails', protect, fetchAllCustomers);
router.delete('/customerdelete/:customerId', protect, deleteCustomer);
router.put('/customerupdate/:customerId', protect, updateCustomer);
router.get("/customer/:customerId", getCustomerPickups);

module.exports = router;