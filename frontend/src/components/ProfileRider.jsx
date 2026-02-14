import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import LayoutRider from "./LayoutRider";
import "./Profile.css";

export default function ProfileRider() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);

      if (parsedUser.role === "Rider") {
        fetchRiderPickups(parsedUser.riderId);
      } else {
        setLoading(false);
      }
    } else {
      navigate("/login");
    }
  }, [navigate]);

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      const response = await axios.patch(
        `http://localhost:5000/api/rider/pickups/status/${orderId}`,
        { status: newStatus }
      );
      alert(response.data.message);

      // If delivered to warehouse -> remove row from UI (already backend removes job)
      if (newStatus === "At Warehouse Hub") {
        setPickups((prev) => prev.filter((p) => p.orderId !== orderId));

        } else if (newStatus === "Out For Delivery") {
        // remove canceled jobs from UI as well
        setPickups((prev) => prev.filter((p) => p.orderId !== orderId));
      
      } else if (newStatus === "Cancelled") {
        // remove canceled jobs from UI as well
        setPickups((prev) => prev.filter((p) => p.orderId !== orderId));
      } else {
        // Update UI status for Picked-Up
        setPickups((prev) =>
          prev.map((p) =>
            p.orderId === orderId ? { ...p, status: newStatus } : p
          )
        );
      }

    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status");
    }
  };

  const fetchRiderPickups = async (riderId) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/rider/pickups/${riderId}`
      );
      setPickups(response.data.data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching pickups:", error);
      setLoading(false);
    }
  };

  if (!user) return <div>Loading...</div>;
  if (loading) return <div>Loading pickups...</div>;

  return (
    <div className="page-layout-profile">
      <LayoutRider />
      <div className="profile-container">
        <h2>Rider Profile</h2>
        <div className="profile-details-grid">
          {Object.entries(user).map(([key, value]) => (
            <div className="profile-field" key={key}>
              <strong>{key}:</strong> {value ? value.toString() : ""}
            </div>
          ))}
        </div>

        <h3 style={{ marginTop: "30px" }}>Assigned Pickups</h3>
            {pickups.filter(p => p.status === "Assigned" || p.status === "Picked-Up" || p.status === "Out For Delivery").length > 0 ? (
              <div className="pickup-table-wrapper">
              <table className="pickup-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Pickup Date</th>
                    <th>Pickup Time</th>
                    <th>Customer Name</th>
                    <th>Address</th>
                    <th>Telephone</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pickups.filter(p => p.status === "Assigned" || p.status === "Picked-Up" || p.status === "Out For Delivery").map((pickup) => (
                    <tr key={pickup._id}>
                      <td>{pickup.orderId}</td>
                      <td>{new Date(pickup.pickupDate).toLocaleDateString()}</td>
                      <td>{pickup.pickupTime}</td>
                      <td>{pickup.userId?.fullname}</td>
                      <td>{pickup.userId?.address}</td>
                      <td>{pickup.userId?.tele}</td>
                      <td>{pickup.status}</td>
                      <td className="action-column">
                        {/* STEP 1: Rider sees Picked-Up & Cancel buttons */}
                        {pickup.status === "Assigned" && (
                          <>
                            <button
                              className="pickup-btn picked"
                              onClick={() => handleStatusUpdate(pickup.orderId, "Picked-Up")}
                            >
                              Pick Up
                            </button>
                            <button
                              className="pickup-btn cancel"
                              onClick={() => handleStatusUpdate(pickup.orderId, "Cancelled")}
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {pickup.status === "Out For Delivery" && (
                          <>
                            <button
                              className="pickup-btn handover"
                              onClick={() => handleStatusUpdate(pickup.orderId, "Completed")}

                            >
                              Hand Over
                            </button>
                            <button
                              className="pickup-btn cancel"
                              onClick={() => handleStatusUpdate(pickup.orderId, "Cancelled")}
                            >
                              Cancel
                            </button>
                          </>
                        )}

                        {/* STEP 2: After Pickup → show Deliver button */}
                        {pickup.status === "Picked-Up" && (
                          <button
                            className="pickup-btn deliver"
                            onClick={() => handleStatusUpdate(pickup.orderId, "At Warehouse Hub")}
                          >
                            Give to Warehouse
                          </button>
                        )}

                        {/* STEP 3: Completed / At Warehouse Hub → remove row */}
                        {(pickup.status === "Delivered" || pickup.status === "At Warehouse Hub") && (
                          <span>Completed</span>
                        )}
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            ) : (
              <p>No assigned pickups found.</p>
            )}

        <button onClick={() => navigate("/")}>Go Home</button>
      </div>
    </div>
  );
}