import { Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import API from "../api/axios";
import "./StaffDetails.css";
import { toast } from "react-toastify";
import LayoutAdmin from "./LayoutAdmin";

export default function PickupDetails() {
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchName, setSearchName] = useState("");
  const [searchEmpId, setSearchEmpId] = useState("");
  const [filteredPickups, setFilteredPickups] = useState([]);

  const [selectedPickup, setSelectedPickup] = useState(null);
const [showModal, setShowModal] = useState(false);


  const handleViewPickup = async (orderId) => {
  try {
    const token = localStorage.getItem("token");

    const res = await API.get(`/addpickup/pickupdetails/${orderId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    setSelectedPickup(res.data.data);
    setShowModal(true);

  } catch (err) {
    toast.error("Failed to load pickup details");
  }
};


  useEffect(() => {
    const fetchPickups = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(
          "http://localhost:5000/api/addpickup/pickupdetails",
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
          setPickups(data.data || []);
          setFilteredPickups(data.data || []);
        } else {
          toast.error(data.message || "Failed to fetch pickups");
        }
      } catch (err) {
        toast.error("Server not responding");
      } finally {
        setLoading(false);
      }
    };

    fetchPickups();
  }, []);

    const handleDelete = async (orderId) => {
    if (!window.confirm(`Are you sure you want to delete order ${orderId}?`)) return;

    try {
      const token = localStorage.getItem("token");
      const res = await API.delete(`/addpickup/pickupdelete/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(res.data.message);
      setPickups(prev => prev.filter(r => r.orderId !== orderId));
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data.message) {
        toast.error(err.response.data.message);
      } else {
        toast.error("Error deleting order");
      }
    }
  };

  // Search filtering
  useEffect(() => {
    let results = pickups;

    if (searchName.trim() !== "") {
      const q = searchName.trim().toLowerCase();
      results = results.filter(
        (p) =>
          (p.receiverName && p.receiverName.toLowerCase().includes(q)) ||
          (p.customerId && p.customerId.toLowerCase().includes(q)) ||
          (p.orderId && p.orderId.toLowerCase().includes(q)) ||
          (p.riderId && p.riderId.toLowerCase().includes(q))
      );
    }

    if (searchEmpId.trim() !== "") {
      const q = searchEmpId.trim().toLowerCase();
      results = results.filter(
        (p) =>
          (p.orderId && p.orderId.toLowerCase().includes(q)) ||
          (p.customerId && p.customerId.toLowerCase().includes(q)) ||
          (p.riderId && p.riderId.toLowerCase().includes(q))
      );
    }

    setFilteredPickups(results);
  }, [searchName, searchEmpId, pickups]);

  if (loading) return <p>Loading pickups...</p>;

  if (pickups.length === 0) return <p>No pickups found.</p>;

  return (
    <div className="page-layout">
      <LayoutAdmin />

      <div className="dashboard-container">
        {/* Top Stats */}
        <div className="stats-cards">
          <div className="stat-card">
            <h3>Total Orders</h3>
            <p>{pickups.length}</p>
          </div>
          <div className="stat-card">
            <h3>Completed</h3>
            <p>{pickups.filter((p) => p.status === "Completed").length}</p>
          </div>
          <div className="stat-card">
            <h3>Cancelled</h3>
            <p>{pickups.filter((p) => p.status === "Cancelled").length}</p>
          </div>
        </div>

        {/* Search Section – Now identical to StaffDetails.jsx */}
        <div className="search-addstaff">
          <div className="search-section">
            <div className="search-box">
              <input
                type="text"
                placeholder="Enter Name"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
              <button type="submit">Search</button>
            </div>

            <div className="search-box">
              <input
                type="text"
                placeholder="Enter Order Id"
                value={searchEmpId}
                onChange={(e) => setSearchEmpId(e.target.value)}
              />
              <button type="submit">Search</button>
            </div>
          </div>
        </div>
      </div>

      {/* Pickups Table */}
      <div className="staff-container">
        {filteredPickups.length > 0 ? (
          <div className="table-scroll">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Tracking ID</th>
                  <th>Pickup Date</th>
                  <th>Pickup Time</th>
                  <th>Quantity</th>
                  <th>Amount (Rs.)</th>
                  <th>Customer ID</th>
                  <th>Rider ID</th>
                  <th>Receiver<br/> Name</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredPickups.map((pickup) => (
                  <tr key={pickup._id}>
                    <td>{pickup.orderId}</td>
                    <td>{pickup.trackingId}</td>
                    <td>
                      {pickup.pickupDate
                        ? new Date(pickup.pickupDate).toLocaleDateString()
                        : "-"}
                    </td>
                    <td>{pickup.pickupTime || "-"}</td>
                    <td>{pickup.quantity || "-"}</td>
                    <td>{pickup.amount || "-"}</td>
                    <td>{pickup.customerId || "-"}</td>
                    <td>{pickup.riderId || "Not Assigned"}</td>
                    <td>{pickup.receiverName || "-"}</td>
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
                          ? "delivered"
                          : pickup.status === "Cancelled"
                          ? "cancelled"
                          : ""
                        }`}
                      >
                        {pickup.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="view-action"
                        onClick={() => handleViewPickup(pickup.orderId)}
                      >
                        View
                      </button>

                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No pickups match your search.</p>
        )}
      </div>

        {showModal && selectedPickup && (
<div className="modal-overlay">
  <div className="modal-box">

    <h2>Pickup Details - {selectedPickup.orderId}</h2>

    <table className="details-table">
      <tbody>
        <tr>
          <td>Receiver Name:</td>
          <td>{selectedPickup.receiverName}</td>
          <td>Receiver Phone:</td>
          <td>{selectedPickup.receiverTel}</td>
        </tr>
        <tr>
          <td>Receiver Email:</td>
          <td>{selectedPickup.receiverEmail}</td>
          <td>Receiver Address:</td>
          <td>{selectedPickup.receiverAddress}</td>
        </tr>
        <tr>
          <td>District:</td>
          <td>{selectedPickup.district}</td>
          <td>Pickup Type:</td>
          <td>{selectedPickup.pickupType}</td>
        </tr>
        <tr>
          <td>Pickup Date:</td>
          <td>{new Date(selectedPickup.pickupDate).toLocaleDateString()}</td>
          <td>Pickup Time:</td>
          <td>{selectedPickup.pickupTime}</td>
        </tr>
        <tr>
          <td>Quantity:</td>
          <td>{selectedPickup.quantity}</td>
          <td>Amount:</td>
          <td>Rs. {selectedPickup.amount}</td>
        </tr>
        <tr>
          <td>Status:</td>
          <td>{selectedPickup.status}</td>
          <td>Payment Method:</td>
          <td>{selectedPickup.paymentMethod}</td>
        </tr>
        <tr>
          <td>Payment Status:</td>
          <td>{selectedPickup.paymentStatus}</td>
          <td>Tracking ID:</td>
          <td>{selectedPickup.trackingId}</td>
        </tr>
      </tbody>
    </table>

    {selectedPickup.userId && (
      <>
        <h3>Customer Details</h3>
        <table className="details-table">
          <tbody>
            <tr>
              <td>Name:</td>
              <td>{selectedPickup.userId.fullname}</td>
              <td>Email:</td>
              <td>{selectedPickup.userId.email}</td>
            </tr>
            <tr>
              <td>NIC:</td>
              <td>{selectedPickup.userId.nic}</td>
              <td>District:</td>
              <td>{selectedPickup.userId.district}</td>
            </tr>
          </tbody>
        </table>
      </>
    )}

    <button className="close-modal" onClick={() => setShowModal(false)}>Close</button>
  </div>
</div>



)}


    </div>
  );
}
