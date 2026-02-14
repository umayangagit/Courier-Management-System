import React, { useState, useEffect } from "react";
import API from "../api/axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./SignupSR.css";
import LayoutAdmin from "./LayoutAdmin";

export default function AddDistrictHub() {
  const [formData, setFormData] = useState({
    branchId: "",
    branchName: "",
    address: "",
    manager: "",
    email: "",
    contactNumber: "",
    capacity: "",
    connectedProvincialHub: "",
    vehicleIds: []
  });

  const [provincialHubs, setProvincialHubs] = useState([]); // store all provincial hubs

  // Fetch provincial hubs on mount
  useEffect(() => {
    const fetchProvincialHubs = async () => {
      try {
        const res = await API.get("/provincialhub/hubdetails"); // adjust if your route is different
        setProvincialHubs(res.data);
      } catch (err) {
        toast.error("Failed to load Provincial Hubs");
      }
    };

    fetchProvincialHubs();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await API.post("/districtdhub/dhubcreate", formData);

      if (res.status === 201) {
        toast.success("District Hub added successfully!");
        localStorage.setItem("token", res.data.token);
      }
    } catch (err) {
      if (err.response && err.response.data) {
        toast.error(err.response.data.message || "Add failed");
      } else {
        toast.error("Server not responding");
      }
    }
  };

  return (
    <div className="page-layout">
      <LayoutAdmin />
      <div className="rider-signup-container">
        <ToastContainer position="top-right" autoClose={3000} />
        <h3>Add District Hub</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="branchId"
            placeholder="Hub ID"
            value={formData.branchId}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="branchName"
            placeholder="Hub Name"
            value={formData.branchName}
            onChange={handleChange}
            required
          />

          {/* Dropdown for connected Provincial Hub */}
          <select
            name="connectedProvincialHub"
            value={formData.connectedProvincialHub}
            onChange={handleChange}
            required
          >
            <option value="" disabled>Select Provincial Hub</option>
            {provincialHubs.map((hub) => (
              <option key={hub._id} value={hub._id}>
                {hub.hubName}
              </option>
            ))}
          </select>

          <input
            type="text"
            name="address"
            placeholder="Address"
            value={formData.address}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="manager"
            placeholder="Manager"
            value={formData.manager}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <input
            type="number"
            name="contactNumber"
            placeholder="Contact Number"
            value={formData.contactNumber}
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

          <button type="submit">Create District Hub</button>
        </form>
      </div>
    </div>
  );
}
