const express = require('express');
const router = express.Router();
const { createPickup, fetchAllPickups, deletePickup, getDeliveryCharge, assignVehicleToPickup,assignDeliveryRiderHandler, fetchPickup, fetchMyPickups, fetchViewPickup } = require('../controllers/addpickupController');
const protect = require('../middleware/authMiddleware');

router.post('/', protect, createPickup);
router.get('/pickupdetails', protect, fetchAllPickups);
router.post('/riderassign', protect);
router.get('/getdeliverycharge', protect, getDeliveryCharge);
router.get('/myorders', protect, fetchMyPickups);
router.get('/fetchpickup/:id', protect, fetchPickup);
router.get("/pickupdetails/:orderId", protect, fetchViewPickup);
router.delete('/pickupdelete/:orderId', protect, deletePickup);
router.patch("/assignvehicle/:orderId", protect, assignVehicleToPickup);
router.patch("/assigndeliveryrider/:orderId", protect, assignDeliveryRiderHandler);

module.exports = router;