import React, { useState } from "react";
import API from "../api/axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./SignupSR.css";
import LayoutAdmin from "./LayoutAdmin";

export default function RiderSignup() {
  const [formData, setFormData] = useState({
    fullname: "",
    nic: "",
    district: "",
    tele: "",
    vehicleNumber: "",
    password: "",
    cpassword: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;

    // NIC validation: only numbers and 'V', max length 12
    if (name === "nic") {
      newValue = value.toUpperCase().replace(/[^0-9V]/g, "").slice(0, 12);
    }

    // Tele validation: only numbers, max length 10
    if (name === "tele") {
      newValue = value.replace(/[^0-9]/g, "").slice(0, 10);
    }

    // Vehicle Number: automatically uppercase letters
    if (name === "vehicleNumber") {
      newValue = value.toUpperCase();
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
      const res = await API.post("/rider/registerrider", formData);

      if (res.status === 201) {
        toast.success("Rider registration successful!");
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
        <h3>Rider Sign Up</h3>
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
            required
          />
          <select
            name="district"
            value={formData.district}
            onChange={handleChange}
            required
          >
            <option value="" disabled>
              District
            </option>
            <option value="colombo">Colombo</option>
            <option value="gampaha">Gampaha</option>
            <option value="kalutara">Kalutara</option>
            <option value="kandy">Kandy</option>
            <option value="matale">Matale</option>
            <option value="nuwara-eliya">Nuwara Eliya</option>
            <option value="galle">Galle</option>
            <option value="matara">Matara</option>
            <option value="hambantota">Hambantota</option>
            <option value="jaffna">Jaffna</option>
            <option value="kilinochchi">Kilinochchi</option>
            <option value="mannar">Mannar</option>
            <option value="vavuniya">Vavuniya</option>
            <option value="mullaitivu">Mullaitivu</option>
            <option value="batticaloa">Batticaloa</option>
            <option value="ampara">Ampara</option>
            <option value="trincomalee">Trincomalee</option>
            <option value="kurunegala">Kurunegala</option>
            <option value="puttalam">Puttalam</option>
            <option value="anuradhapura">Anuradhapura</option>
            <option value="polonnaruwa">Polonnaruwa</option>
            <option value="badulla">Badulla</option>
            <option value="monaragala">Monaragala</option>
            <option value="ratnapura">Ratnapura</option>
            <option value="kegalle">Kegalle</option>
          </select>
          <input
            type="text"
            name="tele"
            placeholder="Tele"
            value={formData.tele}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="vehicleNumber"
            placeholder="Vehicle Number"
            value={formData.vehicleNumber}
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
          <button type="submit">Register Rider</button>
        </form>
      </div>
    </div>
  );
}
