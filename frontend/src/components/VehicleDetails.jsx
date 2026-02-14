import React, { useEffect, useState } from "react";
import API from "../api/axios";
import { toast } from "react-toastify";
import { FiEdit } from "react-icons/fi";
import { RiDeleteBin5Fill } from "react-icons/ri";
import { FaTruckMedical } from "react-icons/fa6";
import { Link } from "react-router-dom";
import LayoutAdmin from "./LayoutAdmin";
import "react-toastify/dist/ReactToastify.css";
import "./StaffDetails.css";

export default function Vehicles() {
  const [vehicles, setvehicles] = useState([]);
  const [searchregistrationNumber, setSearchregistrationNumber] = useState("");
  const [searchvehicleId, setSearchvehicleId] = useState("");
  const [selectedvehicle, setSelectedvehicle] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const filteredvehicles = vehicles.filter((vehicle) => {
    const nameMatch = searchregistrationNumber
      ? vehicle.registrationNumber.toLowerCase().includes(searchregistrationNumber.toLowerCase())
      : true;

    const idMatch = searchvehicleId
      ? vehicle.vehicleId.toLowerCase().includes(searchvehicleId.toLowerCase())
      : true;

    return nameMatch && idMatch;
  });

   const handleSearch = () => {
    if (!searchregistrationNumber.trim() && !searchvehicleId.trim()) {
      toast.info("Please enter a search value");
    }
  };

  useEffect(() => {
    const fetchvehicles = async () => {
      try {
        const res = await API.get("/vehicle/vehicledetails");
        if (res.status === 200) {
          setvehicles(res.data);
        }
      } catch (err) {
        toast.error("Error fetching vehicles");
      }
    };
    fetchvehicles();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this vehicle?")) return;
    try {
      const res = await API.delete(`/vehicle/vehicledelete/${id}`);
      toast.success(res.data.message);
      setvehicles((prev) => prev.filter((vehicle) => vehicle._id !== id));
    } catch (err) {
      toast.error("Error deleting vehicle");
    }
  };

  const handleUpdate = (id) => {
    const vehicle = vehicles.find((h) => h._id === id);
    setSelectedvehicle(vehicle);
    setShowModal(true);
  };

  const handleChange = (e) => {
    setSelectedvehicle({ ...selectedvehicle, [e.target.name]: e.target.value });
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put(`/vehicle/vehicleupdate/${selectedvehicle._id}`, selectedvehicle);
      toast.success("Updated Successfully");
      setvehicles((prev) => prev.map((h) => (h._id === selectedvehicle._id ? selectedvehicle : h)));
      setShowModal(false);
      setSelectedvehicle(null);
    } catch (err) {
      toast.error("Error updating vehicle");
    }
  };

  return (
    <div className="page-layout">
      <LayoutAdmin />

      <div className="dashboard-container">
         <div className="stats-cards">
          <div className="stat-card">
            <h3>Total Vehicles</h3>
            <p>{vehicles.length}</p>
          </div>
          <div className="stat-card">
            <h3>In Use Vehicles</h3>
            <p>{vehicles.filter((s) => s.status === "In Use").length}</p>
          </div>
          <div className="stat-card">
            <h3>Available Vehicles</h3>
            <p>{vehicles.filter((s) => s.status === "Available").length}</p>
          </div>
        </div>

       <div className="search-addstaff">
          <div className="search-section">
            <div className="search-box">
              <input
                type="text"
                placeholder="Vehicle Number"
                value={searchregistrationNumber}
                onChange={(e) => setSearchregistrationNumber(e.target.value)}
              />
              <button onClick={handleSearch}>Search</button>
            </div>

            <div className="search-box">
              <input
                type="text"
                placeholder="Vehicle ID"
                value={searchvehicleId}
                onChange={(e) => setSearchvehicleId(e.target.value)}
              />
              <button onClick={handleSearch}>Search</button>
            </div>
          </div>

          <div className="add-staff-box">
            <div className="add-staff">
              <Link to="/addvehicle">
                <button>
                  <FaTruckMedical size={20} /> Add Vehicle
                </button>
              </Link>
            </div>
          </div>
        </div>
        </div>
        
      

        <div className="staff-container">
         { vehicles.length > 0 ? (
          <div className="table-scroll">
          <table className="staff-table">
            <thead>
              <tr>
                <th>Vehicle ID</th>
                <th>Type</th>
                <th>Vehicle Number</th>
                <th>Assigned Hub</th>
                <th>Hub Type</th>
                <th>Driver</th>
                <th>Telephone</th>
                <th>Capacity</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredvehicles.map((vehicle) => (
                <tr key={vehicle._id}>
                  <td>{vehicle.vehicleId}</td>
                  <td>{vehicle.vehicleType}</td>
                  <td>{vehicle.registrationNumber}</td>
                  <td style={{ textAlign: "left" }}>
                    {vehicle.assignedHub ? (
                        <>
                        {vehicle.assignedHub.hubId || vehicle.assignedHub.branchId} - {vehicle.assignedHub.hubName || vehicle.assignedHub.branchName}
                        </>
                    ) : (
                        <span>No Hubs</span>
                    )}
                  </td>
                   <td>
                        {vehicle.assignedHubType
                            ? vehicle.assignedHubType === "ProvincialHub"
                            ? "Provincial Hub"
                            : vehicle.assignedHubType === "DistrictHub"
                            ? "District Hub"
                            : vehicle.assignedHubType
                            : "N/A"}
                    </td>
                  <td>{vehicle.driverName}</td>
                  <td>{vehicle.driverContact}</td>
                  <td>{vehicle.capacity}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        vehicle.status === "Available"
                          ? "available"
                          : vehicle.status === "Under Maintenance"
                          ? "maintenance"
                          : "inuse"
                      }`}
                    >
                      {vehicle.status}
                    </span>
                  </td>
                  <td>
                    <FiEdit className="icon-btn-update" onClick={() => handleUpdate(vehicle._id)} size={17}  /> &nbsp;
                    <RiDeleteBin5Fill className="icon-btn-delete" onClick={() => handleDelete(vehicle._id)} size={18} />
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>
          ) : (
            <p>No vehicles found.</p>
          )}
      </div>

      {showModal && selectedvehicle && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Update Provincial vehicle</h3>
            <form onSubmit={handleUpdateSubmit}>
              <input type="text" name="vehicleId" value={selectedvehicle.vehicleId} onChange={handleChange}/>
              <input type="text" name="vehicleType" value={selectedvehicle.vehicleType} onChange={handleChange} />
              <input type="text" name="registrationNumber" value={selectedvehicle.registrationNumber} onChange={handleChange} />
              <input type="text" name="driverName" value={selectedvehicle.driverName} onChange={handleChange}  />
              <input type="text" name="driverContact" value={selectedvehicle.driverContact} onChange={handleChange}  />
              <input type="number" name="capacity" value={selectedvehicle.capacity} onChange={handleChange} />
              <select name="status" value={selectedvehicle.status} onChange={handleChange}>
                <option value="Available">Available</option>
                <option value="InUse">In Use</option>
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
