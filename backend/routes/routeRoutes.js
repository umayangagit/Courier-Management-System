const express = require("express");
const router = express.Router();

const {
  createRoute,
  getAllRoutes,
  getRouteById,
  updateRoute,
  deleteRoute,
  assignVehicles,
  addHubs,
  removeHub,
} = require("../controllers/routeController");


router.post("/routecreate", createRoute);
router.get("/routedetails", getAllRoutes);
router.get("/routefetch/:id", getRouteById);
router.put("/updateroute/:id", updateRoute);
router.delete("deleteroute/:id", deleteRoute);


router.post("/assign-vehicles", assignVehicles);
router.post("/add-hubs", addHubs);
router.post("/remove-hub", removeHub);

module.exports = router;
