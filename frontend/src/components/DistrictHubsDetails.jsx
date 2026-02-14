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

export default function DistrictHubs() {
  const [dhubs, setdhubs] = useState([]);
  const [searchbranchName, setSearchbranchName] = useState("");
  const [searchbranchId, setSearchbranchId] = useState("");
  const [selecteddhub, setSelecteddhub] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const filtereddhubs = dhubs.filter((dhub) => {
    const nameMatch = searchbranchName
      ? dhub.branchName.toLowerCase().includes(searchbranchName.toLowerCase())
      : true;

    const idMatch = searchbranchId
      ? dhub.branchId.toLowerCase().includes(searchbranchId.toLowerCase())
      : true;

    return nameMatch && idMatch;
  });

   const handleSearch = () => {
    if (!searchbranchName.trim() && !searchbranchId.trim()) {
      toast.info("Please enter a search value");
    }
  };

  useEffect(() => {
    const fetchdhubs = async () => {
      try {
        const res = await API.get("/districthub/dhubdetails");
        if (res.status === 200) {
          setdhubs(res.data);
        }
      } catch (err) {
        toast.error("Error fetching dhubs");
      }
    };
    fetchdhubs();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this dhub?")) return;
    try {
      const res = await API.delete(`/districthub/dhubdelete/${id}`);
      toast.success(res.data.message);
      setdhubs((prev) => prev.filter((dhub) => dhub._id !== id));
    } catch (err) {
      toast.error("Error deleting dhub");
    }
  };

  const handleUpdate = (id) => {
    const dhub = dhubs.find((h) => h._id === id);
    setSelecteddhub(dhub);
    setShowModal(true);
  };

  const handleChange = (e) => {
    setSelecteddhub({ ...selecteddhub, [e.target.name]: e.target.value });
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put(`/districthub/dhubupdate/${selecteddhub._id}`, selecteddhub);
      toast.success("Updated Successfully");
      setdhubs((prev) => prev.map((h) => (h._id === selecteddhub._id ? selecteddhub : h)));
      setShowModal(false);
      setSelecteddhub(null);
    } catch (err) {
      toast.error("Error updating dhub");
    }
  };

  return (
    <div className="page-layout">
      <LayoutAdmin />

      <div className="dashboard-container">
         <div className="stats-cards">
          <div className="stat-card">
            <h3>Total Hubs</h3>
            <p>{dhubs.length}</p>
          </div>
          <div className="stat-card">
            <h3>Active Hubs</h3>
            <p>16</p>
          </div>
          <div className="stat-card">
            <h3>Maintenance Hubs</h3>
            <p>{dhubs.filter((s) => s.status === "Under Maintenance").length}</p>
          </div>
        </div>

       <div className="search-addstaff">
          <div className="search-section">
            <div className="search-box">
              <input
                type="text"
                placeholder="Hub Name"
                value={searchbranchName}
                onChange={(e) => setSearchbranchName(e.target.value)}
              />
              <button onClick={handleSearch}>Search</button>
            </div>

            <div className="search-box">
              <input
                type="text"
                placeholder="Hub ID"
                value={searchbranchId}
                onChange={(e) => setSearchbranchId(e.target.value)}
              />
              <button onClick={handleSearch}>Search</button>
            </div>
          </div>

          <div className="add-staff-box">
            <div className="add-staff">
              <Link to="/adddistricthub">
                <button>
                  <MdAddHomeWork size={20} /> Add Hub
                </button>
              </Link>
            </div>
          </div>
        </div>
        </div>
        
      

        <div className="staff-container">
         { dhubs.length > 0 ? (
          <div className="table-scroll">
          <table className="staff-table">
            <thead>
              <tr>
                <th>Hub ID</th>
                <th>Hub Name</th>
                <th>Connected Provincial Hub</th>
                <th>Manager</th>
                <th>Email</th>
                <th>Contact</th>
                <th>Capacity</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filtereddhubs.map((dhub) => (
                <tr key={dhub._id}>
                  <td>{dhub.branchId}</td>
                  <td>{dhub.branchName}</td>
                  <td style={{ textAlign: "left" }}>
                    {dhub.connectedProvincialHub ? (
                        <>
                        {dhub.connectedProvincialHub.hubId} - {dhub.connectedProvincialHub.hubName}
                        </>
                    ) : (
                        <span>No branch</span>
                    )}
                  </td>

                  <td>{dhub.manager}</td>
                  <td>{dhub.email}</td>
                  <td>{dhub.contactNumber}</td>
                  <td>{dhub.capacity}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        dhub.operationalStatus === "Active"
                          ? "active"
                          : dhub.operationalStatus === "Under Maintenance"
                          ? "maintenance"
                          : "inactive"
                      }`}
                    >
                      {dhub.operationalStatus}
                    </span>
                  </td>
                  <td>
                    <FiEdit className="icon-btn-update" onClick={() => handleUpdate(dhub._id)} size={17}  /> &nbsp;
                    <RiDeleteBin5Fill className="icon-btn-delete" onClick={() => handleDelete(dhub._id)} size={18} />
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
          ) : (
            <p>No dhubs found.</p>
          )}
      </div>

      {showModal && selecteddhub && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Update Provincial dhub</h3>
            <form onSubmit={handleUpdateSubmit}>
              <input type="text" name="branchName" value={selecteddhub.branchName} onChange={handleChange} />
              <input type="text" name="manager" value={selecteddhub.manager} onChange={handleChange}  />
              <input type="text" name="email" value={selecteddhub.email} onChange={handleChange} />
              <input type="text" name="contactNumber" value={selecteddhub.contactNumber} onChange={handleChange} />
              <input type="number" name="capacity" value={selecteddhub.capacity} onChange={handleChange} />

              <select name="operationalStatus" value={selecteddhub.operationalStatus} onChange={handleChange}>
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
