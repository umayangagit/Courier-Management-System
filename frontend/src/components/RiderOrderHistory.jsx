import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import LayoutRider from "./LayoutRider";
import "./RiderOrders.css";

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

        <h3 className="h3Rider" style={{ marginTop: "30px" }}>Pickups History</h3>
            {pickups.length > 0 ? (
              <div className="pickup-table-rider-wrapper">
              <table className="pickup-table-rider">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Pickup Date</th>
                    <th>Pickup Time</th>
                    <th>Customer Name</th>
                    <th>Address</th>
                    <th>Telephone</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pickups.map((pickup) => (
                    <tr key={pickup._id}>
                      <td>{pickup.orderId}</td>
                      <td>{new Date(pickup.pickupDate).toLocaleDateString()}</td>
                      <td>{pickup.pickupTime}</td>
                      <td>{pickup.userId?.fullname}</td>
                      <td>{pickup.userId?.address}</td>
                      <td>{pickup.userId?.tele}</td>
                      <td>
                        <span
                        className={`status-badge-rider ${
                            pickup.pickupStatus === "Completed"
                            ? "completed"
                            : pickup.pickupStatus === "Assigned"
                            ? "assigned"
                            : pickup.pickupStatus === "Picked-Up"
                            ? "pickedup"
                            : pickup.pickupStatus === "Cancelled"
                            ? "cancelled"
                            : ""
                        }`}
                        >
                        {pickup.pickupStatus}
                        </span>
                    </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            ) : (
              <p>No assigned pickups found.</p>
            )}

        <button className="btn-rider" onClick={() => navigate("/profilerider")}>Back</button>

    </div>
  );
}
