import React, { useState, useEffect } from "react";
import API from "../api/axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./SignupSR.css";
import LayoutAdmin from "./LayoutAdmin";

export default function AddVehicle() {
  const [formData, setFormData] = useState({
    vehicleId: "",
    vehicleType: "",
    registrationNumber: "",
    driverName: "",
    driverContact: "",
    capacity: "",
    assignedHub: "",
  });

  const [hubs, setHubs] = useState([]);

  useEffect(() => {
    const fetchBothHubs = async () => {
      try {
        const res = await API.get("/vehicle/getbothhubs");
        console.log("Hubs data:", res.data); // 👀 Check this in console
        setHubs(res.data);
      } catch (err) {
        toast.error("Failed to fetch hubs");
      }
    };
    fetchBothHubs();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const [hubId, hubType] = formData.assignedHub.split("|");

      const payload = {
        ...formData,
        assignedHub: hubId,
        assignedHubType: hubType,
      };

      const res = await API.post("/vehicle/vehiclecreate", payload);

      if (res.status === 201) {
        toast.success("Vehicle added successfully!");
        setFormData({
          vehicleId: "",
          vehicleType: "",
          registrationNumber: "",
          driverName: "",
          driverContact: "",
          capacity: "",
          assignedHub: "",
        });
      }
    } catch (err) {
      toast.error("Failed to add vehicle");
    }
  };

  return (
    <div className="page-layout">
      <LayoutAdmin />
      <div className="rider-signup-container">
        <ToastContainer />
        <h3>Add Vehicle</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="vehicleId"
            placeholder="Vehicle ID"
            value={formData.vehicleId}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="vehicleType"
            placeholder="Vehicle Type"
            value={formData.vehicleType}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="registrationNumber"
            placeholder="Vehicle Number"
            value={formData.registrationNumber}
            onChange={handleChange}
            required
          />

          {/* ✅ Dropdown for both hubs */}
          <select
            name="assignedHub"
            value={formData.assignedHub}
            onChange={handleChange}
            required
          >
            <option value="">Select Hub</option>
            {hubs.length === 0 ? (
              <option disabled>Loading hubs...</option>
            ) : (
              hubs.map((hub) => (
                <option key={hub._id} value={`${hub._id}|${hub.type}`}>
                  {hub.name} ({hub.type})
                </option>
              ))
            )}
          </select>

          <input
            type="text"
            name="driverName"
            placeholder="Driver Name"
            value={formData.driverName}
            onChange={handleChange}
            required
          />
          <input
            type="number"
            name="driverContact"
            placeholder="Contact Number"
            value={formData.driverContact}
            onChange={handleChange}
            required
          />
          <input
            type="number"
            name="capacity"
            placeholder="Capacity"
            value={formData.capacity}
            onChange={handleChange}
            required
          />

          <button type="submit">Add Vehicle</button>
        </form>
      </div>
    </div>
  );
}
