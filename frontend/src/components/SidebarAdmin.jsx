import React from 'react';
import './Sidebar.css';
import { FaBook, FaTachometerAlt, FaTruckLoading, FaWarehouse, FaRoad} from "react-icons/fa";
import { FaPeopleGroup, FaTruckFront  } from "react-icons/fa6";
import { PiWarehouseFill } from "react-icons/pi";
import { MdPeopleAlt} from "react-icons/md";
import { GiCash, GiFullMotorcycleHelmet } from "react-icons/gi";
import { Link } from "react-router-dom";

export default function Sidebar() {
  return (
    <div className="sidebar">
  <ul>
    <li><Link to="/dashboardadmin"><FaTachometerAlt size={20} className="sidebar-icon"  />Dashboard</Link></li>
    <li><Link to="/allorders"><FaBook size={20}  className="sidebar-icon" />Orders</Link></li>
    <li><Link to="/staffdetails"><FaPeopleGroup size={20}  className="sidebar-icon" />Staff</Link></li>
    <li><Link to="/riderdetails"><GiFullMotorcycleHelmet size={20}  className="sidebar-icon" />Riders</Link></li>
    <li><Link to="/customerdetails"><MdPeopleAlt size={20}  className="sidebar-icon" />Customers</Link></li>
    <li>
          <details>
            <summary><FaTruckLoading size={24} className="sidebar-icon" />Logistics Management</summary>
            <ul class="submenu">
              <li><Link to="/provincialhubsdetails"><FaWarehouse size={20} className="sidebar-icon" />Provincial Hubs</Link></li>
              <li><Link to="/districthubsdetails"><PiWarehouseFill size={20} className="sidebar-icon" />District Hubs</Link></li>
              <li><Link to="/vehicledetails"><FaTruckFront size={20} className="sidebar-icon" />Vehicles</Link></li>
              <li><Link to="/routedetails"><FaRoad size={20} className="sidebar-icon" />Routes</Link></li>
            </ul>
          </details>
    </li>
    <li><Link to="/orderspayments"><GiCash size={21}  className="sidebar-icon" />Payments</Link></li>
  </ul>
</div>

  )
}
