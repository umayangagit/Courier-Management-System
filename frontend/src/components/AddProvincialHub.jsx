import React, { useState } from "react";
import API from "../api/axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./SignupSR.css";
import LayoutAdmin from "./LayoutAdmin";

export default function AddProvincialHub() {
  const [formData, setFormData] = useState({
    hubId: "",
    hubName: "",
    address: "",
    manager: "",
    email: "",
    contactNumber: "",
    capacity: "",
    connectedDistrictBranches: [],
    vehicleIds: []
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();


    try {
      const res = await API.post("/provincialhub/hubcreate", formData);

      if (res.status === 201) {
        toast.success("Hub added successful!");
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
          <LayoutAdmin/>
    <div className="rider-signup-container">
      <ToastContainer position="top-right" autoClose={3000} />
      <h3>Add Provincial Hub</h3>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="hubId"
          placeholder=" Hub ID"
          value={formData.hubId}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="hubName"
          placeholder="Hub Name"
          value={formData.hubName}
          onChange={handleChange}
          required
        />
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
        <button type="submit">Create Hub</button>
      </form>
    </div>
    </div>
  );
}