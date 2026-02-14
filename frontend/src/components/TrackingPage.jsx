import React, { useState } from "react";
import LayoutReceiver from "./LayoutReceiver";
import "./TrackingPage.css";
import {
  FaCheckCircle,
  FaClock,
  FaMotorcycle,
  FaWarehouse,
  FaShippingFast,
} from "react-icons/fa";
import { GiFullMotorcycleHelmet, GiCardPickup } from "react-icons/gi";
import { MdWarehouse, MdCancel } from "react-icons/md";

export default function TrackingPage() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [pickupData, setPickupData] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const statuses = [
    "Pending",
    "Assigned",
    "Picked-Up",
    "At Warehouse Hub",
    "In-Transit",
    "At Final Warehouse Hub",
    "Out For Delivery",
    "Completed",
    "Cancelled",
  ];

  const statusIcons = {
    Pending: <FaClock size={17} />,
    Assigned: <GiFullMotorcycleHelmet size={17} />,
    "Picked-Up": <GiCardPickup size={17} />,
    "At Warehouse Hub": <FaWarehouse size={17} />,
    "In-Transit": <FaShippingFast size={17} />,
    "At Final Warehouse Hub": <MdWarehouse size={17} />,
    "Out For Delivery": <FaMotorcycle size={17} />,
    Completed: <FaCheckCircle size={17} />,
    Cancelled: <MdCancel size={19} />,
  };

  const handleTrack = async () => {
    setErrorMsg("");
    setPickupData(null);

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `http://localhost:5000/api/addpickup/pickupdetails`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await res.json();
      if (!res.ok) {
        setErrorMsg("Server error, try again later.");
        return;
      }

      const found = result.data.find(
        (item) => item.trackingId === trackingNumber
      );

      if (!found) {
        setErrorMsg("Your tracking ID is invalid.");
      } else {
        setPickupData(found);
      }
    } catch (err) {
      setErrorMsg("Server not responding.");
    }
  };

  const currentStatusIndex = pickupData
    ? statuses.indexOf(pickupData.status)
    : -1;

  return (
    <div className="page-layout">
      <LayoutReceiver />

      <h1 className="tracking-title">Track Your Parcel</h1>

      <div className="tracking-search-box">
        <input
          type="text"
          placeholder="Enter your tracking number"
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
        />
        <button className="track-btn" onClick={handleTrack}>
          Track
        </button>
      </div>

      {errorMsg && (
        <p style={{ color: "red", fontSize: "18px", marginTop: "20px" }}>
          {errorMsg}
        </p>
      )}

      {pickupData && (
        <div className="tracking-wrapper">
          <div className="timeline-container">
            {statuses.map((label, index) => {
              const isActive = index <= currentStatusIndex;

              return (
                <div key={index} className="timeline-step">
                  <div
                    className={`timeline-icon ${isActive ? "active" : ""}`}
                  >
                    {statusIcons[label]}
                  </div>

                  {index !== statuses.length - 1 && (
                    <div
                      className={`timeline-line ${
                        index < currentStatusIndex ? "active" : ""
                      }`}
                    ></div>
                  )}

                  <span
                    className={`status-badge ${label
                      .toLowerCase()
                      .replace(/ /g, "")
                      .replace(/-/g, "")}`}
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
