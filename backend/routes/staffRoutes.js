// routes/staffRoutes.js
const express = require('express');
const { body } = require('express-validator');
const { registerStaff, fetchAllStaffs, deleteStaff, updateStaff} = require('../controllers/staffController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
  '/registerstaff',
  [
    body('fullname').notEmpty(),
    body('nic').notEmpty(),
    body('tele').notEmpty(),
    body('email').isEmail(),
    body('password').isLength({ min: 6 })
  ],
  registerStaff
);

router.get('/staffdetails', protect, fetchAllStaffs);
router.delete('/staffdelete/:employeeId', protect, deleteStaff);
router.put('/staffupdate/:employeeId', protect, updateStaff);

module.exports = router;