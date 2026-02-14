import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "./Layout";
import "./RiderOrders.css"; // reuse same table css

export default function UserOrders() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);

      if (parsedUser.role === "Customer") {
        fetchCustomerPickups(parsedUser.customerId);
      } else {
        setLoading(false);
      }
    } else {
      navigate("/login");
    }
  }, [navigate]);


  // Fetch pickups for customer

  const fetchCustomerPickups = async (customerId) => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `http://localhost:5000/api/addpickup/myorders`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (res.ok) {
        setPickups(data.data);
      } else {
        console.error("Failed:", data.message);
      }
    } catch (err) {
      console.error("Error fetching customer pickups:", err);
    } finally {
      setLoading(false);
    }
  };


  if (!user) return <div>Loading...</div>;
  if (loading) return <div>Loading pickup details...</div>;


  return (
    <div className="page-layout-profile">
      <Layout />

        <h3 className="h3Rider">My Pickup Orders</h3>

        {pickups.length === 0 ? (
          <p>No pickup orders found.</p>
        ) : (
          <div className="pickup-table-rider-wrapper">
            <table className="pickup-table-rider">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Pickup Date</th>
                  <th>Pickup Time</th>
                  <th>Receiver Name</th>
                  <th>Receiver Telephone</th>
                  <th>District</th>
                  <th>Address</th>
                  <th>Email</th>
                  <th>Amount (Rs.)</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {pickups.map((pickup) => (
                  <tr key={pickup._id}>
                    <td>{pickup.trackingId}</td>
                    <td>{new Date(pickup.pickupDate).toLocaleDateString()}</td>
                    <td>{pickup.pickupTime}</td>
                    <td>{pickup.receiverName}</td>
                    <td>{pickup.receiverTel}</td>
                    <td>{pickup.district}</td>
                    <td>{pickup.receiverAddress}</td>
                    <td>{pickup.receiverEmail}</td>
                    <td>{pickup.amount}</td>
                    <td>
                      <span
                        className={`status-badge-rider ${
                          pickup.status === "Pending"
                            ? "pending"
                            : pickup.status === "Assigned"
                            ? "assigned"
                            : pickup.status === "Picked-Up"
                            ? "pickedup"
                            : pickup.status === "At Warehouse Hub"
                            ? "atwarehousehub"
                            : pickup.status === "In-Transit"
                            ? "intransit"
                            : pickup.status === "At Final Warehouse Hub"
                            ? "atwarehousehub"
                            : pickup.status === "Out For Delivery"
                            ? "oufordelivery"
                            : pickup.status === "Completed"
                            ? "completed"
                            : pickup.status === "Cancelled"
                            ? "cancelled"
                            : ""
                        }`}
                      >
                        {pickup.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <button className="btn-rider" onClick={() => navigate("/")}>Go Home</button>
      </div>

  );
}
