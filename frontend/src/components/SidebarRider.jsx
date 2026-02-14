import React from 'react';
import './Sidebar.css';
import { FaTachometerAlt, FaSignOutAlt  } from "react-icons/fa";
import { MdWorkHistory, MdWork } from "react-icons/md";
import { BsBagXFill, BsFillBagCheckFill } from "react-icons/bs";
import { CgProfile } from "react-icons/cg";
import { Link } from "react-router-dom";


export default function Sidebar() {

 

  return (
    <div class="sidebar">
  <ul>
    <li><Link to="/pro"><FaTachometerAlt size={20}  className="sidebar-icon" />Dashboard</Link></li>
    <li>
      <details>
        <summary><MdWork size={20}  className="sidebar-icon" />My Pickups</summary>
        <ul class="submenu">
          <li><Link to="/ridercompleteorders"><BsFillBagCheckFill size={20} className="sidebar-icon" />Completed Pickups</Link></li>
          <li><Link to="/ridercancelorders"><BsBagXFill size={20} className="sidebar-icon" />Canceled Pickups</Link></li>
        </ul>
      </details>
    </li>
    <li><Link to="/riderorderhistory"><MdWorkHistory size={20}  className="sidebar-icon" />PickUp History</Link></li>
    <li><Link to="/profilerider"><CgProfile size={20}  className="sidebar-icon" />Profile</Link></li>
    <li><Link to="/login"><FaSignOutAlt size={20}  className="sidebar-icon" />Log Out</Link></li>
  </ul>
</div>

  )
}


