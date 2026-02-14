import { Link } from "react-router-dom";
import React, { useEffect, useState } from "react";
import "./StaffDetails.css";
import { toast } from "react-toastify";
import LayoutStaff from "./LayoutStaff";
import { MdGroupAdd } from "react-icons/md";
import { FaTruckArrowRight } from "react-icons/fa6";

export default function PickupDetails() {
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchName, setSearchName] = useState("");
  const [searchEmpId, setSearchEmpId] = useState("");
  const [filteredPickups, setFilteredPickups] = useState([]);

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

const handleTransit = async (pickup) => {
  const token = localStorage.getItem("token");

  if (!pickup.relevantVehicles || pickup.relevantVehicles.length === 0) {
    toast.error("No vehicle available");
    return;
  }

  const vehicleObjectId = pickup.relevantVehicles[0]._id;

  try {
    const res = await fetch(
      `http://localhost:5000/api/status/assignvehicle/${pickup.orderId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ vehicleObjectId }), // VERY IMPORTANT
      }
    );

    const data = await res.json();
    console.log("Frontend API response:", data);

    if (!res.ok) {
      toast.error(data.message || "Failed to update");
      return;
    }

    toast.success("Vehicle Assigned and Pickup In-Transit");
    window.location.reload();
  } catch (err) {
    toast.error("Server not responding");
    console.log("Frontend catch error:", err);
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
      <LayoutStaff />

      <div className="dashboard-container">
        {/* Top Stats */}
        <div className="stats-cards">
          <div className="stat-card">
            <h3>Total Orders</h3>
            <p>{pickups.length}</p>
          </div>
          <div className="stat-card">
            <h3>Assigned</h3>
            <p>{pickups.filter((p) => p.status === "Assigned").length}</p>
          </div>
          <div className="stat-card">
            <h3>Delivered</h3>
            <p>{pickups.filter((p) => p.status === "Delivered").length}</p>
          </div>
        </div>

        {/* Search Section – Now identical to StaffDetails.jsx */}
        <div className="search-addstaff">
          <div className="search-section">
            <div className="search-box">
              <input
                type="text"
                placeholder="Name / Receiver / Customer"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
              <button type="submit">Search</button>
            </div>

            <div className="search-box">
              <input
                type="text"
                placeholder="Order ID / Cust ID / Rider ID"
                value={searchEmpId}
                onChange={(e) => setSearchEmpId(e.target.value)}
              />
              <button type="submit">Search</button>
            </div>
          </div>

          <div className="add-staff-box">
            <div className="add-staff">
              <Link to="/pickupadd">
                <button>
                  <MdGroupAdd size={20} /> Add Pickup
                </button>
              </Link>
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
            {filteredPickups.filter(p => p.status === "At Warehouse Hub").length > 0 ? (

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
                      <th>Assigned Vehicle</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredPickups
                      .filter(p => p.status === "At Warehouse Hub")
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

                          <td>
                            {pickup.relevantVehicles?.map((v) => (
                              <span key={v._id} className="vehicle-id">
                                {v.vehicleId}
                              </span>
                            ))}
                          </td>

                          <td>
                            <span
                              className={`status-badge-rider ${
                                pickup.status === "At Warehouse Hub" ? "atwarehousehub" : ""
                              }`}
                            >
                              {pickup.status}
                            </span>
                          </td>

                          <td>
                            <FaTruckArrowRight
                              className="icon-btn-update"
                              size={17}
                              onClick={() => handleTransit(pickup)}
                            />
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>

            ) : (
              /* SEARCH FOUND RESULTS → BUT NONE ARE WAREHOUSE HUB */
              <p style={{ textAlign: "center", marginTop: "20px", fontSize: "16px" }}>
                No At Warehouse Hub Orders this moment
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
