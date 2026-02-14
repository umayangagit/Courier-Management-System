import React, { useEffect, useState } from "react";
import API from "../api/axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./StaffDetails.css";
import LayoutAdmin from "./LayoutAdmin";
import { FiEdit } from "react-icons/fi";
import { MdGroupAdd } from "react-icons/md";
import { RiDeleteBin5Fill } from "react-icons/ri";
import { Link } from "react-router-dom";

export default function FetchRider() {
  const [Riders, setRiders] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [searchRiderId, setSearchRiderId] = useState("");
  const [selectedRider, setSelectedRider] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // ✅ Filter riders by name and riderId
  const filteredRiders = Riders.filter((rider) => {
    const nameMatch = searchName
      ? rider.fullname.toLowerCase().includes(searchName.toLowerCase())
      : true;

    const riderIdMatch = searchRiderId
      ? rider.riderId &&
        rider.riderId.toString().toLowerCase().includes(searchRiderId.toLowerCase())
      : true;

    return nameMatch && riderIdMatch;
  });

  const handleSearch = () => {
    if (!searchName.trim() && !searchRiderId.trim()) {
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

        const res = await API.get("/rider/riderdetails", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 201) {
          setRiders(res.data.data);
        }
      } catch (err) {
        console.error(err);
        toast.error("Error fetching Rider data");
      }
    };

    fetchData();
  }, []);

  const handleDelete = async (riderId) => {
    if (!window.confirm(`Are you sure you want to delete Rider ${riderId}?`)) return;

    try {
      const token = localStorage.getItem("token");
      const res = await API.delete(`/rider/riderdelete/${riderId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(res.data.message);
      setRiders(prev => prev.filter(r => r.riderId !== riderId));
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data.message) {
        toast.error(err.response.data.message);
      } else {
        toast.error("Error deleting rider");
      }
    }
  };

  // ✅ Open modal for update
  const handleUpdate = (riderId) => {
    const riderToEdit = Riders.find((r) => r.riderId === riderId);
    setSelectedRider(riderToEdit);
    setShowModal(true);
  };

  // ✅ Handle form change in modal
  const handleChange = (e) => {
    setSelectedRider({ ...selectedRider, [e.target.name]: e.target.value });
  };

  // ✅ Submit update
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await API.put(
        `/rider/riderupdate/${selectedRider.riderId}`,
        selectedRider,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message);

      // Update state list with new data
      setRiders(prev =>
        prev.map(r =>
          r.riderId === selectedRider.riderId ? { ...r, ...selectedRider } : r
        )
      );

      setShowModal(false);
      setSelectedRider(null);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data.message) {
        toast.error(err.response.data.message);
      } else {
        toast.error("Error updating rider");
      }
    }
  };

  return (
    <div className="page-layout">
      <LayoutAdmin />

      <div className="dashboard-container">
        {/* Top Stats */}
        <div className="stats-cards">
          <div className="stat-card">
            <h3>Total Riders</h3>
            <p>{Riders.length}</p>
          </div>
          <div className="stat-card">
            <h3>Available Riders</h3>
            <p>{Riders.filter((s) => s.status === "Available").length}</p>
          </div>
          <div className="stat-card">
            <h3>In Progress</h3>
            <p>{Riders.filter((s) => s.status === "In Progress").length}</p>
          </div>
        </div>

        {/* Search Section */}
        <div className="search-addstaff">
          <div className="search-section">
            <div className="search-box">
              <input
                type="text"
                placeholder="Name"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
              <button onClick={handleSearch}>Search</button>
            </div>
            <div className="search-box">
              <input
                type="text"
                placeholder="Rider ID"
                value={searchRiderId}
                onChange={(e) => setSearchRiderId(e.target.value)}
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

      {/* Rider Table */}
      <div className="staff-container">
        {Riders.length > 0 ? (
          <div className="table-scroll">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Rider ID</th>
                  <th>Full Name</th>
                  <th>NIC</th>
                  <th>Telephone</th>
                  <th>Vehicle Number</th>
                  <th>District</th>
                  <th>Active Jobs</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRiders.map((rider) => (
                  <tr key={rider._id}>
                    <td>{rider.riderId}</td>
                    <td>{rider.fullname}</td>
                    <td>{rider.nic}</td>
                    <td>{rider.tele}</td>
                    <td>{rider.vehicleNumber}</td>
                    <td>{rider.district}</td>
                    <td>{rider.activeJobs}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          rider.status === "Available" ? "available" : "inprogress"
                        }`}
                      >
                        {rider.status}
                      </span>
                    </td>
                    <td>
                      <FiEdit className="icon-btn-update"  onClick={() => handleUpdate(rider.riderId)} size={17} /> &nbsp;
                      <RiDeleteBin5Fill className="icon-btn-delete" 
                        onClick={() => handleDelete(rider.riderId)}
                        size={18}
                        color="red"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No Rider found</p>
        )}
      </div>

      {/* ✅ Update Rider Modal */}
      {showModal && selectedRider && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Update Rider</h2>
            <form onSubmit={handleUpdateSubmit}>
              <input
                type="text"
                name="fullname"
                value={selectedRider.fullname}
                onChange={handleChange}
                placeholder="Full Name"
                required
              />
              <input
                type="text"
                name="nic"
                value={selectedRider.nic}
                onChange={handleChange}
                placeholder="NIC"
                required
              />
              <input
                type="text"
                name="tele"
                value={selectedRider.tele}
                onChange={handleChange}
                placeholder="Telephone"
                required
              />
              <input
                type="text"
                name="vehicleNumber"
                value={selectedRider.vehicleNumber}
                onChange={handleChange}
                placeholder="Vehicle Number"
                required
              />
              <input
                type="text"
                name="district"
                value={selectedRider.district}
                onChange={handleChange}
                placeholder="District"
                required
              />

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
