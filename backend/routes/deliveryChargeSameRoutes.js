const express = require("express");
const router = express.Router();
const chargeController = require("../controllers/deliverChargeSameController");

router.post("/chargecreate", chargeController.addCharges);
router.get("/chargedetails", chargeController.getCharges);
router.put("/chargeupdate", chargeController.updateCharges);

module.exports = router;
