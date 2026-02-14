import React, { useEffect, useState } from "react";
import API from "../api/axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./StaffDetails.css";
import LayoutAdmin from "./LayoutAdmin";
import { FiEdit } from "react-icons/fi";
import { RiDeleteBin5Fill } from "react-icons/ri";
import { MdGroupAdd } from "react-icons/md";
import { Link } from "react-router-dom";

export default function FetchRoute() {
  const [routes, setRoutes] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [searchRouteId, setSearchRouteId] = useState("");
  const [searchProvince, setSearchProvince] = useState("");
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const filteredRoutes = routes.filter((route) => {
    const routeIdMatch = searchRouteId
      ? route.routeId.toLowerCase().includes(searchRouteId.toLowerCase())
      : true;

    const provinceMatch = searchProvince
      ? route.fromProvince.toLowerCase().includes(searchProvince.toLowerCase()) ||
        route.toProvince.toLowerCase().includes(searchProvince.toLowerCase())
      : true;

    return routeIdMatch && provinceMatch;
  });


    const handleSearch = () => {
    if (!searchName.trim() && !searchRouteId.trim()) {
      toast.info("Please enter a search value");
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          toast.error("No token found. Please log in.");
          return;
        }

        const res = await API.get("/route/routedetails", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 200) {
          setRoutes(res.data.data);
        }
      } catch (err) {
        console.error(err);
        toast.error("Error fetching route data");
      }
    };

    fetchData();
  }, []);

  const handleDelete = async (routeId) => {
    if (!window.confirm(`Are you sure you want to delete route ${routeId}?`)) return;

    try {
      const token = localStorage.getItem("token");
      const res = await API.delete(`/route/deleteroute/${routeId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success(res.data.message);
      setRoutes(prev => prev.filter(r => r.routeId !== routeId));
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Error deleting route");
    }
  };

  const handleUpdate = (routeId) => {
    const routeToEdit = routes.find((r) => r.routeId === routeId);
    setSelectedRoute(routeToEdit);
    setShowModal(true);
  };

  const handleChange = (e) => {
    setSelectedRoute({ ...selectedRoute, [e.target.name]: e.target.value });
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await API.put(
        `/route/updateroute/${selectedRoute._id}`,
        selectedRoute,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message);

      setRoutes(prev =>
        prev.map(r => (r._id === selectedRoute._id ? { ...r, ...selectedRoute } : r))
      );

      setShowModal(false);
      setSelectedRoute(null);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Error updating route");
    }
  };

  return (
    <div className="page-layout">
      <LayoutAdmin />

      <div className="dashboard-container">
        {/* Stats */}
        <div className="stats-cards">
          <div className="stat-card">
            <h3>Total Routes</h3>
            <p>{routes.length}</p>
          </div>
          <div className="stat-card">
            <h3>Active</h3>
            <p>{routes.filter(r => r.status === "Active").length}</p>
          </div>
          <div className="stat-card">
            <h3>Inactive</h3>
            <p>{routes.filter(r => r.status === "Inactive").length}</p>
          </div>
        </div>

        {/* Search & Add */}
        <div className="search-addstaff">
          <div className="search-section">
            <div className="search-box">
              <input
                type="text"
                placeholder="Route ID"
                value={searchRouteId}
                onChange={(e) => setSearchRouteId(e.target.value)}
              />
              <button onClick={handleSearch}>Search</button>
            </div>
            <div className="search-box">
              <input
                type="text"
                placeholder="Province"
                value={searchProvince}
                onChange={(e) => setSearchProvince(e.target.value)}
              />
              <button onClick={handleSearch}>Search</button>
            </div>
          </div>

          <div className="add-staff-box">
                      <div className="add-staff">
                        <Link to="/rideradd">
                          <button>
                            <MdGroupAdd size={20} /> Add Rider
                          </button>
                        </Link>
                      </div>
                    </div>
        </div>
      </div>

      {/* Route Table */}
      <div className="staff-container">
        {routes.length > 0 ? (
          <div className="table-scroll">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Route ID</th>
                  <th>From Province</th>
                  <th>To Province</th>
                  <th>Distance (km)</th>
                  <th>Est. Time</th>
                  <th>Delivery Charge</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRoutes.map((route) => (
                  <tr key={route._id}>
                    <td>{route.routeId}</td>
                    <td>{route.fromProvince}</td>
                    <td>{route.toProvince}</td>
                    <td>{route.distanceKm}</td>
                    <td>{route.estimatedTime}</td>
                    <td>Rs.{route.deliveryCharge || 0}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          route.status === "Active" ? "active" : "inactive"
                        }`}
                      >
                        {route.status}
                      </span>
                    </td>
                    <td>
                      <FiEdit
                        className="icon-btn-update"
                        onClick={() => handleUpdate(route.routeId)}
                        size={17}
                      />{" "}
                      &nbsp;
                      <RiDeleteBin5Fill
                        className="icon-btn-delete"
                        onClick={() => handleDelete(route.routeId)}
                        size={18}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No routes found</p>
        )}
      </div>

      {/* Update Modal */}
      {showModal && selectedRoute && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Update Route</h2>
            <form onSubmit={handleUpdateSubmit}>
              <input
                type="text"
                name="fromProvince"
                value={selectedRoute.fromProvince}
                onChange={handleChange}
                placeholder="From Province"
                required
              />
              <input
                type="text"
                name="toProvince"
                value={selectedRoute.toProvince}
                onChange={handleChange}
                placeholder="To Province"
                required
              />
              <input
                type="number"
                name="distanceKm"
                value={selectedRoute.distanceKm}
                onChange={handleChange}
                placeholder="Distance (km)"
                required
              />
              <input
                type="text"
                name="estimatedTime"
                value={selectedRoute.estimatedTime}
                onChange={handleChange}
                placeholder="Estimated Time"
                required
              />
              <input
                type="number"
                name="deliveryCharge"
                value={selectedRoute.deliveryCharge}
                onChange={handleChange}
                placeholder="Delivery Charge"
                required
              />
              <select
                name="status"
                value={selectedRoute.status}
                onChange={handleChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
              <div className="modal-actions">
                <button type="submit">Update</button>
                <button type="button" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
