import React, { useEffect, useState } from "react";
import API from "../api/axios";
import { toast } from "react-toastify";
import { FiEdit } from "react-icons/fi";
import { RiDeleteBin5Fill } from "react-icons/ri";
import { MdAddHomeWork } from "react-icons/md";
import { Link } from "react-router-dom";
import LayoutAdmin from "./LayoutAdmin";
import "react-toastify/dist/ReactToastify.css";
import "./StaffDetails.css";

export default function ProvincialHubs() {
  const [hubs, setHubs] = useState([]);
  const [searchHubName, setSearchHubName] = useState("");
  const [searchHubId, setSearchHubId] = useState("");
  const [selectedHub, setSelectedHub] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const filteredHubs = hubs.filter((hub) => {
    const nameMatch = searchHubName
      ? hub.hubName.toLowerCase().includes(searchHubName.toLowerCase())
      : true;

    const idMatch = searchHubId
      ? hub.hubId.toLowerCase().includes(searchHubId.toLowerCase())
      : true;

    return nameMatch && idMatch;
  });

   const handleSearch = () => {
    if (!searchHubName.trim() && !searchHubId.trim()) {
      toast.info("Please enter a search value");
    }
  };

  useEffect(() => {
    const fetchHubs = async () => {
      try {
        const res = await API.get("/provincialhub/hubdetails");
        if (res.status === 200) {
          setHubs(res.data);
        }
      } catch (err) {
        toast.error("Error fetching hubs");
      }
    };
    fetchHubs();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this hub?")) return;
    try {
      const res = await API.delete(`/provincialhub/hubdelete/${id}`);
      toast.success(res.data.message);
      setHubs((prev) => prev.filter((hub) => hub._id !== id));
    } catch (err) {
      toast.error("Error deleting hub");
    }
  };

  const handleUpdate = (id) => {
    const hub = hubs.find((h) => h._id === id);
    setSelectedHub(hub);
    setShowModal(true);
  };

  const handleChange = (e) => {
    setSelectedHub({ ...selectedHub, [e.target.name]: e.target.value });
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put(`/provincialhub/hubupdate/${selectedHub._id}`, selectedHub);
      toast.success("Updated Successfully");
      setHubs((prev) => prev.map((h) => (h._id === selectedHub._id ? selectedHub : h)));
      setShowModal(false);
      setSelectedHub(null);
    } catch (err) {
      toast.error("Error updating hub");
    }
  };

  return (
    <div className="page-layout">
      <LayoutAdmin />

      <div className="dashboard-container">
         <div className="stats-cards">
          <div className="stat-card">
            <h3>Total Hubs</h3>
            <p>{hubs.length}</p>
          </div>
          <div className="stat-card">
            <h3>Active Hubs</h3>
            <p>{hubs.filter((s) => s.status === "Active").length}</p>
          </div>
          <div className="stat-card">
            <h3>Maintenance Hubs</h3>
            <p>{hubs.filter((s) => s.status === "Under Maintenance").length}</p>
          </div>
        </div>

       <div className="search-addstaff">
          <div className="search-section">
            <div className="search-box">
              <input
                type="text"
                placeholder="Hub Name"
                value={searchHubName}
                onChange={(e) => setSearchHubName(e.target.value)}
              />
              <button onClick={handleSearch}>Search</button>
            </div>

            <div className="search-box">
              <input
                type="text"
                placeholder="Hub ID"
                value={searchHubId}
                onChange={(e) => setSearchHubId(e.target.value)}
              />
              <button onClick={handleSearch}>Search</button>
            </div>
          </div>

          <div className="add-staff-box">
            <div className="add-staff">
              <Link to="/addprovincialhub">
                <button>
                  <MdAddHomeWork size={20} /> Add Hub
                </button>
              </Link>
            </div>
          </div>
        </div>
        </div>
        
      

        <div className="staff-container">
         { hubs.length > 0 ? (
          <div className="table-scroll">
          <table className="staff-table">
            <thead>
              <tr>
                <th>Hub ID</th>
                <th>Hub Name</th>
                <th>Connected Branches</th>
                <th>Manager</th>
                <th>Email</th>
                <th>Contact</th>
                <th>Capacity</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredHubs.map((hub) => (
                <tr key={hub._id}>
                  <td>{hub.hubId}</td>
                  <td>{hub.hubName}</td>
                  <td  style={{ textAlign: "left" }}>
                    {hub.connectedDistrictBranches && hub.connectedDistrictBranches.length > 0 ? (
                      hub.connectedDistrictBranches.map((branch, index) => (
                        <div key={index}>
                          {branch.branchId} - {branch.branchName}
                        </div>
                      ))
                    ) : (
                      <span>No branches</span>
                    )}
                  </td>
                  <td>{hub.manager}</td>
                  <td>{hub.email}</td>
                  <td>{hub.contactNumber}</td>
                  <td>{hub.capacity}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        hub.operationalStatus === "Active"
                          ? "active"
                          : hub.operationalStatus === "Under Maintenance"
                          ? "maintenance"
                          : "inactive"
                      }`}
                    >
                      {hub.operationalStatus}
                    </span>
                  </td>

                  <td>
                    <FiEdit className="icon-btn-update" onClick={() => handleUpdate(hub._id)} size={17}  /> &nbsp;
                    <RiDeleteBin5Fill className="icon-btn-delete" onClick={() => handleDelete(hub._id)} size={18} />
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
          ) : (
            <p>No hubs found.</p>
          )}
      </div>

      {showModal && selectedHub && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Update Provincial Hub</h3>
            <form onSubmit={handleUpdateSubmit}>
              <input type="text" name="hubName" value={selectedHub.hubName} onChange={handleChange}  />
              <input type="text" name="manager" value={selectedHub.manager} onChange={handleChange}  />
              <input type="text" name="email" value={selectedHub.email} onChange={handleChange}  />
              <input type="text" name="contactNumber" value={selectedHub.contactNumber} onChange={handleChange} />
              <input type="number" name="capacity" value={selectedHub.capacity} onChange={handleChange} />
              <select name="operationalStatus" value={selectedHub.operationalStatus} onChange={handleChange}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Under Maintenance">Under Maintenance</option>
              </select>

              <div className="modal-actions">
                <button type="submit">Update</button>
                <button type="button" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
)}
