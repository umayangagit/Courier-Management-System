const express = require("express");
const router = express.Router();
const controller = require("../controllers/vehicleController");

router.post("/vehiclecreate", controller.createVehicle);
router.get("/vehicledetails", controller.getAllVehicles);
router.get("/getbothhubs", controller.getAllBothHubs);
router.get("/getvehicles", controller.getVehicles);
router.get("/:id", controller.getVehicleById);
router.put("/vehicleupdate/:id", controller.updateVehicle);
router.delete("/vehicledelete/:id", controller.deleteVehicle);

module.exports = router;
