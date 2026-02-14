import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Profile.css";
import LayoutStaff from "./LayoutStaff";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      // Not logged in, redirect to login
      navigate("/login");
    }
  }, [navigate]);

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="page-layout-profile">
        <LayoutStaff/>
    <div className="profile-container">
      <h2>Profile Details</h2>
      <div className="profile-details-grid">
        {Object.entries(user).map(([key, value]) => (
          <div className="profile-field" key={key}>
            <strong>{key}:</strong> {value ? value.toString() : ""}
          </div>
        ))}
      </div>
      <button onClick={() => navigate("/")}>Go Home</button>
    </div>
    </div>
  );
}