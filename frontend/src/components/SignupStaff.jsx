import React, { useState } from "react";
import API from "../api/axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./SignupSR.css";
import LayoutAdmin from "./LayoutAdmin";

export default function StaffSignup() {
  const [formData, setFormData] = useState({
    fullname: "",
    nic: "",
    tele: "",
    email: "",
    password: "",
    cpassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    let newValue = value;

    // NIC validation: allow only numbers and 'V', max length 12
    if (name === "nic") {
      newValue = value.toUpperCase().replace(/[^0-9V]/g, "").slice(0, 12);
    }

    // Tele validation: allow only numbers, max length 10
    if (name === "tele") {
      newValue = value.replace(/[^0-9]/g, "").slice(0, 10);
    }

    setFormData({
      ...formData,
      [name]: newValue,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Password match validation
    if (formData.password !== formData.cpassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const res = await API.post("/staff/registerstaff", formData);

      if (res.status === 201) {
        toast.success("Staff registration successful!");
        localStorage.setItem("token", res.data.token);
      }
    } catch (err) {
      if (err.response && err.response.data) {
        toast.error(err.response.data.message || "Registration failed");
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
        <h3>Staff Sign Up</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="fullname"
            placeholder="Full Name"
            value={formData.fullname}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="nic"
            placeholder="NIC"
            value={formData.nic}
            onChange={handleChange}
            maxLength={12}  
            required
          />
          <input
            type="text"
            name="tele"
            placeholder="Tele"
            value={formData.tele}
            onChange={handleChange}
            maxLength={10}  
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
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="cpassword"
            placeholder="Confirm Password"
            value={formData.cpassword}
            onChange={handleChange}
            required
          />
          <button type="submit">Register Staff</button>
        </form>
      </div>
    </div>
  );
}
