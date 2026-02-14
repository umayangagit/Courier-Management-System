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

export default function FetchStaff() {
  const [staffs, setStaffs] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [searchEmpId, setSearchEmpId] = useState("");
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [showModal, setShowModal] = useState(false);

 const filteredStaffs = staffs.filter((staff) => {
  const nameMatch = searchName
    ? staff.fullname.toLowerCase().includes(searchName.toLowerCase())
    : true;

  const empIdMatch = searchEmpId
    ? staff.employeeId &&
      staff.employeeId.toString().toLowerCase().includes(searchEmpId.toLowerCase())
    : true;

  return nameMatch && empIdMatch;
});


  const handleSearch = () => {
    if (!searchName.trim() && !searchEmpId.trim()) {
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

        const res = await API.get("/staff/staffdetails", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 201) {
          setStaffs(res.data.data);
        }
      } catch (err) {
        console.error(err);
        toast.error("Error fetching staff data");
      }
    };

    fetchData();
  }, []);

    const handleDelete = async (employeeId) => {
    if (!window.confirm(`Are you sure you want to delete Staff ${employeeId}?`)) return;

    try {
      const token = localStorage.getItem("token");
      const res = await API.delete(`/staff/staffdelete/${employeeId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(res.data.message);
      // Refresh list
      setStaffs(prevStaffs => prevStaffs.filter(s => s.employeeId !== employeeId));
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data.message) {
        toast.error(err.response.data.message);
      } else {
        toast.error("Error deleting staff");
      }
    }
  };

    // ✅ Open modal for update
  const handleUpdate = (employeeId) => {
    const staffToEdit = staffs.find((r) => r.employeeId === employeeId);
    setSelectedStaff(staffToEdit);
    setShowModal(true);
  };

  // ✅ Handle form change in modal
  const handleChange = (e) => {
    setSelectedStaff({ ...selectedStaff, [e.target.name]: e.target.value });
  };

  // ✅ Submit update
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await API.put(
        `/staff/staffupdate/${selectedStaff.employeeId}`,
        selectedStaff,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message);

      // Update state list with new data
      setStaffs(prev =>
        prev.map(r =>
          r.employeeId === selectedStaff.employeeId ? { ...r, ...selectedStaff } : r
        )
      );

      setShowModal(false);
      setSelectedStaff(null);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data.message) {
        toast.error(err.response.data.message);
      } else {
        toast.error("Error updating staff");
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
            <h3>Total Staff</h3>
            <p>{staffs.length}</p>
          </div>
          <div className="stat-card">
            <h3>Active Staff</h3>
            <p>{staffs.filter((s) => s.status === "Active").length}</p>
          </div>
          <div className="stat-card">
            <h3>Inactive Staff</h3>
            <p>{staffs.filter((s) => s.status === "Inactive").length}</p>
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
                placeholder="Emp ID"
                value={searchEmpId}
                onChange={(e) => setSearchEmpId(e.target.value)}
              />
              <button onClick={handleSearch}>Search</button>
            </div>
          </div>

          <div className="add-staff-box">
            <div className="add-staff">
              <Link to="/staffadd">
                <button>
                  <MdGroupAdd size={20} /> Add Staff
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Staff Table */}
      <div className="staff-container">
        {staffs.length > 0 ? (
          <div className="table-scroll">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Full Name</th>
                  <th>NIC</th>
                  <th>Telephone</th>
                  <th>Email</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredStaffs.map((staff) => (
                  <tr key={staff._id}>
                    <td>{staff.employeeId}</td>
                    <td>{staff.fullname}</td>
                    <td>{staff.nic}</td>
                    <td>{staff.tele}</td>
                    <td>{staff.email}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          staff.status === "Active" ? "active" : "inactive"
                        }`}
                      >
                        {staff.status === "Active" ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <FiEdit className="icon-btn-update"   onClick={() => handleUpdate(staff.employeeId)} size={17} />&nbsp;
                      <RiDeleteBin5Fill className="icon-btn-delete"   onClick={() => handleDelete(staff.employeeId)} size={18} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p>No staff found</p>
        )}
      </div>
{/* ✅ Update Rider Modal */}
      {showModal && selectedStaff && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Update Staff</h2>
            <form onSubmit={handleUpdateSubmit}>
              <input
                type="text"
                name="fullname"
                value={selectedStaff.fullname}
                onChange={handleChange}
                placeholder="Full Name"
                required
              />
              <input
                type="text"
                name="nic"
                value={selectedStaff.nic}
                onChange={handleChange}
                placeholder="NIC"
                required
              />
              <input
                type="text"
                name="tele"
                value={selectedStaff.tele}
                onChange={handleChange}
                placeholder="Telephone"
                required
              />
              <input
                type="text"
                name="email"
                value={selectedStaff.email}
                onChange={handleChange}
                placeholder="Email"
                required
              />
              <select
                name="status"
                value={selectedStaff.status}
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







