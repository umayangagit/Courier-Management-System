// routes/staffRoutes.js
const express = require('express');
const { body } = require('express-validator');
const { registerRider, fetchAllRiders,  deleteRider, updateRider, getRiderPickups, updatePickupStatus} = require('../controllers/riderController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.post(
  '/registerrider',
  [
    body('fullname').notEmpty(),
    body('nic').notEmpty(),
    body('district').notEmpty(),
    body('tele').notEmpty(),
    body('vehicleNumber').notEmpty(),
    body('password').isLength({ min: 6 })
  ],
  registerRider
);

router.get('/riderdetails', protect, fetchAllRiders);
router.delete('/riderdelete/:riderId', protect, deleteRider);
router.put('/riderupdate/:riderId', protect, updateRider);
router.get("/pickups/:riderId", getRiderPickups);
router.patch("/pickups/status/:orderId", updatePickupStatus);

module.exports = router;