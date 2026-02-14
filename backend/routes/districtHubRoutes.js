const express = require("express");
const router = express.Router();
const controller = require("../controllers/districtHubController");

router.post("/dhubcreate", controller.createDistrictHub);
router.get("/dhubdetails", controller.getAllDistrictHubs);
router.get("/:id", controller.getDistrictHubById);
router.put("/dhubupdate/:id", controller.updateDistrictHub);
router.delete("/dhubdelete/:id", controller.deleteDistrictHub);

module.exports = router;
