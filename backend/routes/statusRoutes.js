const express = require("express");
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const {assignVehicleToPickup, moveToFinalWarehouse } = require("../controllers/statusController");


router.patch("/assignvehicle/:orderId", protect, assignVehicleToPickup);
router.patch("/finalwarehouse/:orderId", protect, moveToFinalWarehouse);

module.exports = router;
