import { Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import "./StaffDetails.css";
import { toast } from "react-toastify";
import LayoutAdmin from "./LayoutAdmin";
import { MdGroupAdd } from "react-icons/md";
import { FaTruckArrowRight } from "react-icons/fa6";

export default function PickupDetails() {
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchName, setSearchName] = useState("");
  const [searchEmpId, setSearchEmpId] = useState("");
  const [filteredPickups, setFilteredPickups] = useState([]);

  const [totalPayments, setTotalPayments] = useState(0);
  const [paidPayments, setPaidPayments] = useState(0);
  const [awaitingPayments, setAwaitingPayments] = useState(0);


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


          setTotalPayments(data.totalPayments);
          setPaidPayments(data.paidPayments);
          setAwaitingPayments(data.awaitingPayments);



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
          <div className="stat-card"  style={{ backgroundColor: "#d6c100ff" }}>
            <h3>Total Payments</h3>
            <p>Rs.{totalPayments.toLocaleString()}</p>
          </div>
          <div className="stat-card" style={{ backgroundColor: "#06e80eff" }}>
            <h3>Paid Payments</h3>
            <p>Rs.{paidPayments.toLocaleString()}</p>
          </div>
          <div className="stat-card"  style={{ backgroundColor: "#f53232ff" }}>
            <h3>Pending Payments</h3>
            <p>Rs.{awaitingPayments.toLocaleString()}</p>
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
                placeholder="Enter Order ID"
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
        {/* If search gives ZERO pickups */}
        {filteredPickups.length === 0 ? (
          <p style={{ textAlign: "center", marginTop: "20px", fontSize: "16px" }}>
            No pickups match your search.
          </p>
        ) : (

          /* Else → show filtered warehouse hub pickups OR show no-warehouse msg */
          <>
            {filteredPickups.length > 0 ? (

              /* SHOW TABLE WHEN WAREHOUSE HUB ORDERS EXIST */
              <div className="table-scroll">
                <table className="staff-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Pickup Date</th>
                      <th>Pickup Time</th>
                      <th>Route ID</th>
                      <th>From</th>
                      <th>To</th>
                      <th>Receiver Name</th>
                      <th>Amount (Rs.)</th>
                      <th>Order Status</th>
                      <th>Payment Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredPickups 
                      .map((pickup) => (
                        <tr key={pickup._id}>
                          <td>{pickup.orderId}</td>

                          <td>
                            {pickup.pickupDate
                              ? new Date(pickup.pickupDate).toLocaleDateString()
                              : "-"}
                          </td>

                          <td>{pickup.pickupTime || "-"}</td>
                          <td>{pickup.routeId}</td>
                          <td>{pickup.userId?.district}</td>
                          <td>{pickup.district}</td>
                          <td>{pickup.receiverName || "-"}</td>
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
                           <span className={`status-badge-payment ${
                            pickup.paymentStatus === "Paid" ? "paid" : "awaiting"
                             }`}>
                            {pickup.paymentStatus}
                           </span>
                           </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

            ) : (
              /* SEARCH FOUND RESULTS → BUT NONE ARE WAREHOUSE HUB */
              <p style={{ textAlign: "center", marginTop: "20px", fontSize: "16px" }}>
                No Payments this moment
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
