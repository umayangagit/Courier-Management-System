import React, { useState } from "react";
import image from "../assests/container-img.svg";
import styles from "./Signup.css";
import API from "../api/axios"; // axios instance
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import { Link } from "react-router-dom";

export default function Signup() {
  const [formData, setFormData] = useState({
    fullname: "",
    nic: "",
    tele: "",
    email: "",
    district: "",
    address: "",
    password: "",
    cpassword: "",
  });

  // Handle input change with validation for NIC and Tele
  const handleChange = (e) => {
    const { name, value } = e.target;
    let newValue = value;

    // NIC: allow only numbers and 'V', max length 12
    if (name === "nic") {
      newValue = value.toUpperCase().replace(/[^0-9V]/g, "").slice(0, 12);
    }

    // Tele: allow only numbers, max length 10
    if (name === "tele") {
      newValue = value.replace(/[^0-9]/g, "").slice(0, 10);
    }

    setFormData({
      ...formData,
      [name]: newValue,
    });
  };

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.cpassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      const res = await API.post("/users/register", formData);

      if (res.status === 201) {
        toast.success("Registration successful!");
        console.log("User:", res.data.user);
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
    <div>
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="container">
        <div className="container-caption">
          <h2>
            Ceylon Courier <span className="highlight">Service</span>
          </h2>
        </div>

        <div className="container-img">
          <img src={image} className="img" alt="image" />
        </div>

        <div className="container-captions">
          <h2>Sign Up</h2>
        </div>

        <div className="signup-formx">
          <form onSubmit={handleSubmit}>
            <table>
              <tbody>
                <tr>
                  <td>
                    <input
                      type="text"
                      name="fullname"
                      placeholder="Full Name"
                      value={formData.fullname}
                      onChange={handleChange}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      name="nic"
                      placeholder="NIC"
                      value={formData.nic}
                      onChange={handleChange}
                      required
                    />
                  </td>
                </tr>

                <tr>
                  <td>
                    <input
                      type="text"
                      name="tele"
                      placeholder="Tele"
                      value={formData.tele}
                      onChange={handleChange}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="email"
                      name="email"
                      placeholder="Email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </td>
                </tr>

                <tr>
                  <td>
                    <select
                      name="district"
                      value={formData.district}
                      onChange={handleChange}
                      placeholder="District"
                      required
                    >
                      <option value="" disabled selected className="option-district">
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
                  </td>
                  <td>
                    <input
                      type="text"
                      name="address"
                      placeholder="Address"
                      value={formData.address}
                      onChange={handleChange}
                    />
                  </td>
                </tr>

                <tr>
                  <td>
                    <input
                      type="password"
                      name="password"
                      placeholder="Password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                  </td>
                  <td>
                    <input
                      type="password"
                      name="cpassword"
                      placeholder="Confirm Password"
                      value={formData.cpassword}
                      onChange={handleChange}
                      required
                    />
                  </td>
                </tr>

                <tr>
                  <td colSpan="2">
                    <input type="submit" value="Sign Up" />
                  </td>
                </tr>
              </tbody>
            </table>
          </form>
        </div>
      </div>

      <hr className="custom-line" />

      <div className="login-footer">
        <p>
          Already have an account?{" "}
          <Link className="log" to="/login">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
