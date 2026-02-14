const express = require("express");
const router = express.Router();
const controller = require("../controllers/provincialHubController");

router.post("/hubcreate", controller.createHub);
router.get("/hubdetails", controller.getAllHubs);
router.get("/:id", controller.getHubById);
router.put("/hubupdate/:id", controller.updateHub);
router.delete("/hubdelete/:id", controller.deleteHub);

module.exports = router;