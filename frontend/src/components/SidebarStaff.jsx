import React from 'react';
import './Sidebar.css';
import { FaTachometerAlt, FaSignOutAlt, FaWarehouse  } from "react-icons/fa";
import { FaTruckFast } from "react-icons/fa6";
import {  MdWarehouse } from "react-icons/md";
import { CgProfile } from "react-icons/cg";
import { Link } from "react-router-dom";


export default function Sidebar() {

 

  return (
    <div class="sidebar">
  <ul>
    <li><Link to="/pro"><FaTachometerAlt size={20}  className="sidebar-icon" />Dashboard</Link></li>
    <li><Link to="/atwarehousehuborders"><MdWarehouse size={20}  className="sidebar-icon" />At Hub Orders</Link></li>
    <li><Link to="/intransitorders"><FaTruckFast  size={20}  className="sidebar-icon" />In-Transit Orders</Link></li>
    <li><Link to="/atfinalwarehouseorders"><FaWarehouse size={20}  className="sidebar-icon" />At Final Hub Orders</Link></li> 
    <li><Link to="/profilestaff"><CgProfile size={20}  className="sidebar-icon" />Profile</Link></li>
    <li><Link to="/login"><FaSignOutAlt size={20}  className="sidebar-icon" />Log Out</Link></li>
  </ul>
</div>

  )
}


