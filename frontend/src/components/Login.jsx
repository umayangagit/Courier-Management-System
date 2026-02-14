import React, { useState } from "react";
import "./Login.css";
import API from "../api/axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import loginimage from "../assests/login-image.png";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    loginId: "", // can be email OR username
    password: "",
  });

  // handle input change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const payload = {};
      if (formData.loginId.includes("@")) {
        payload.email = formData.loginId; 
      }
      else if (formData.loginId.startsWith("EMP")) {
        payload.employeeId = formData.loginId; // specific staff login
      }
      else if (formData.loginId.startsWith("RID")) {
        payload.riderId = formData.loginId; // specific staff login
      }
      else {
        payload.username = formData.loginId; // admin
      }
      payload.password = formData.password;

      const res = await API.post("/auth/login", payload);
      if (res.status === 200) {
        toast.success("Login successful!");
        localStorage.setItem("token", res.data.token); // save JWT
        localStorage.setItem("user", JSON.stringify(res.data.user)); // save user info

          // Redirect based on user role
          const role = res.data.user.role;
          if (role === "Customer") {
            navigate("/dashboarduser");
          } else if (role === "Rider") {
            navigate("/profilerider");
          } else if (role === "Staff") {
            navigate("/profilestaff");
          } else if (role === "Admin") {
            navigate("/dashboardadmin");
          } else {
            navigate("/");
          }
      }
    } catch (err) {
      if (err.response && err.response.data) {
        toast.error(err.response.data.message || "Login failed");
      } else {
        toast.error("Server not responding");
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-img">
        <h1 className="welcome-title">Welcome to Ceylon Courier</h1>
        <img src={loginimage} className="image" alt="Login Illustration" />
      </div>

      <div className="login-form">
        <ToastContainer position="top-right" autoClose={3000} />
        <div className="forms">
          <h1 className="h1login">Log in</h1>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="loginId"
              placeholder="Enter Email or Username"
              value={formData.loginId}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Enter Password"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <div className="form-links">
              <a href="/forgot-password" className="forgot-link">
                Forgot Password?
              </a>
            </div>

            <button type="submit" className="login-btn">
              Log In
            </button>

            <div className="lines">
              <div className="line1"></div>
              <div className="line2"></div>
            </div>

            <button
              type="button"
              className="signup-btn"
              onClick={() => navigate("/signup")}
            >
              Or Sign up for an Account
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}