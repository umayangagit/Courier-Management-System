import { Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import "./PickupDetails.css"; // optional styling
import { toast } from "react-toastify";
import { BsFillBoxSeamFill } from "react-icons/bs";
import { FaBars } from "react-icons/fa";
import LayoutTable from "./LayoutTable";

export default function PickupDetails() {
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPickups = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch("http://localhost:5000/api/addpickup/pickupdetails", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });


        const data = await res.json();

        if (res.ok) {
          setPickups(data.data); // your backend returns { message, data }
        } else {
          toast.error(data.message || "Failed to fetch pickups");
        }
      } catch (err) {
        console.error("Error fetching pickups:", err);
        toast.error("Server not responding");
      } finally {
        setLoading(false);
      }
    };

    fetchPickups();
  }, []);

  if (loading) return <p>Loading pickups...</p>;

  if (pickups.length === 0) return <p>No pickups found.</p>;

  return (
    <div className=".page-layout">
    <LayoutTable/>
    <div className="pickupdetails-container">
      <Link to="/dashboards" className="text-2xl p-2">
      <FaBars />
    </Link>
      <button type="button" className="add-pickup-btn">Add Pickup</button>
      <h2><BsFillBoxSeamFill color="red" size={30} />&nbsp;&nbsp;&nbsp;Pickup Details</h2>
      <input type="text" className="nic-search" placeholder="NIC"/>

      <div className="pickupdetails-table-wrapper">
      <table className="pickupdetails-table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Tracking ID</th>
            <th>Pickup Date</th>
            <th>Pickup Time</th>
            <th>Receiver Name</th>
            <th>Receiver Tel</th>
            <th>District</th>
            <th>Address</th>
            <th>Email</th>
            <th>Rider ID</th>
            <th>Customer ID</th>
            <th>Customer Name</th>
            <th>Customer Email</th>
            <th>Customer NIC</th>
            <th>Customer Tel</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {pickups.map((pickup) => (
            <tr key={pickup._id}>
              <td>{pickup.orderId}</td>
              <td>{pickup.trackingId}</td>
              <td>{new Date(pickup.pickupDate).toLocaleDateString()}</td>
              <td>{pickup.pickupTime}</td>
              <td>{pickup.receiverName}</td>
              <td>{pickup.receiverTel}</td>
              <td>{pickup.district}</td>
              <td>{pickup.receiverAddress}</td>
              <td>{pickup.receiverEmail}</td>
              <td>{pickup.riderId || "Not Assigned"}</td>
              <td>{pickup.customerId}</td>
              <td>{pickup.userId?.fullname}</td>
              <td>{pickup.userId?.email}</td>
              <td>{pickup.userId?.nic}</td>
              <td>{pickup.userId?.tele}</td>
              <td>
                <span
                  className={`status-badge ${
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
    </div>
    </div>
  );
}

