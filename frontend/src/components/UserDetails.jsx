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

export default function FetchCustomer() {
  const [Customers, setCustomers] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [searchCustomerId, setSearchCustomerId] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // ✅ Filter customers by name and customerId
  const filteredCustomers = Customers.filter((customer) => {
    const nameMatch = searchName
      ? customer.fullname.toLowerCase().includes(searchName.toLowerCase())
      : true;

    const customerIdMatch = searchCustomerId
      ? customer.customerId &&
        customer.customerId.toString().toLowerCase().includes(searchCustomerId.toLowerCase())
      : true;

    return nameMatch && customerIdMatch;
  });

  const handleSearch = () => {
    if (!searchName.trim() && !searchCustomerId.trim()) {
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

        const res = await API.get("/users/customerdetails", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 201) {
          setCustomers(res.data.data);
        }
      } catch (err) {
        console.error(err);
        toast.error("Error fetching Customer data");
      }
    };

    fetchData();
  }, []);

  const handleDelete = async (customerId) => {
    if (!window.confirm(`Are you sure you want to delete Customer ${customerId}?`)) return;

    try {
      const token = localStorage.getItem("token");
      const res = await API.delete(`/users/customerdelete/${customerId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(res.data.message);
      setCustomers(prev => prev.filter(r => r.customerId !== customerId));
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data.message) {
        toast.error(err.response.data.message);
      } else {
        toast.error("Error deleting customer");
      }
    }
  };

  // ✅ Open modal for update
  const handleUpdate = (customerId) => {
    const customerToEdit = Customers.find((r) => r.customerId === customerId);
    setSelectedCustomer(customerToEdit);
    setShowModal(true);
  };

  // ✅ Handle form change in modal
  const handleChange = (e) => {
    setSelectedCustomer({ ...selectedCustomer, [e.target.name]: e.target.value });
  };

  // ✅ Submit update
  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      const res = await API.put(
        `/users/customerupdate/${selectedCustomer.customerId}`,
        selectedCustomer,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message);

      // Update state list with new data
      setCustomers(prev =>
        prev.map(r =>
          r.customerId === selectedCustomer.customerId ? { ...r, ...selectedCustomer } : r
        )
      );

      setShowModal(false);
      setSelectedCustomer(null);
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data.message) {
        toast.error(err.response.data.message);
      } else {
        toast.error("Error updating customer");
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
            <h3>Total Customers</h3>
            <p>{Customers.length}</p>
          </div>
          <div className="stat-card">
            <h3>Active Customers</h3>
            <p>{Customers.filter((s) => s.status === "Active").length}</p>
          </div>
          <div className="stat-card">
            <h3>Inactive Customers</h3>
            <p>{Customers.filter((s) => s.status === "Inactive").length}</p>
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
                placeholder="Customer ID"
                value={searchCustomerId}
                onChange={(e) => setSearchCustomerId(e.target.value)}
              />
              <button onClick={handleSearch}>Search</button>
            </div>
          </div>

          <div className="add-staff-box">
            <div className="add-staff">
              <Link to="/signup">
                <button>
                  <MdGroupAdd size={20} /> Add Customer
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Table */}
      <div className="staff-container">
        {Customers.length > 0 ? (
          <div className="table-scroll">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Customer ID</th>
                  <th>Full Name</th>
                  <th>NIC</th>
                  <th>Telephone</th>
                  <th>Email</th>
                  <th>District</th>
                  <th>Address</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer._id}>
                    <td>{customer.customerId}</td>
                    <td>{customer.fullname}</td>
                    <td>{customer.nic}</td>
                    <td>{customer.tele}</td>
                    <td>{customer.email}</td>
                    <td>{customer.district}</td>
                    <td>{customer.address}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          customer.status === "Active" ? "active" : "inactive"
                        }`}
                      >
                        {customer.status}
                      </span>
                    </td>
                    <td>
                      <FiEdit className="icon-btn-update"  onClick={() => handleUpdate(customer.customerId)} size={17} /> &nbsp;
                      <RiDeleteBin5Fill className="icon-btn-delete" 
                        onClick={() => handleDelete(customer.customerId)}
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
          <p>No Customer found</p>
        )}
      </div>

      {/* ✅ Update Customer Modal */}
      {showModal && selectedCustomer && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Update Customer</h2>
            <form onSubmit={handleUpdateSubmit}>
              <input
                type="text"
                name="fullname"
                value={selectedCustomer.fullname}
                onChange={handleChange}
                placeholder="Full Name"
                required
              />
              <input
                type="text"
                name="nic"
                value={selectedCustomer.nic}
                onChange={handleChange}
                placeholder="NIC"
                required
              />
              <input
                type="text"
                name="tele"
                value={selectedCustomer.tele}
                onChange={handleChange}
                placeholder="Telephone"
                required
              />
              <input
                type="text"
                name="email"
                value={selectedCustomer.email}
                onChange={handleChange}
                placeholder="Email"
                required
              />
              <input
                type="text"
                name="district"
                value={selectedCustomer.district}
                onChange={handleChange}
                placeholder="District"
                required
              />
              <input
                type="text"
                name="address"
                value={selectedCustomer.address}
                onChange={handleChange}
                placeholder="Address"
                required
              />
              <select
                name="status"
                value={selectedCustomer.status}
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
