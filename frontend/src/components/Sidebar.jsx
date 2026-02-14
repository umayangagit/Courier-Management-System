import React from 'react';
import './Sidebar.css';
import { FaBook, FaTachometerAlt, FaSignOutAlt  } from "react-icons/fa";
import { BsBookmarkCheckFill, BsBookmarkXFill, BsFillBookmarksFill } from "react-icons/bs";
import { IoBagAdd } from "react-icons/io5";
import { CgProfile } from "react-icons/cg";
import { Link } from "react-router-dom";


export default function Sidebar() {

 

  return (
    <div class="sidebar">
  <ul>
    <li><Link to="/dashboarduser"><FaTachometerAlt size={20}  className="sidebar-icon" />Dashboard</Link></li>
    <li><Link to="/addpickup"><IoBagAdd size={20}  className="sidebar-icon" />Add PickUp</Link></li>
    <li>
      <details>
        <summary><FaBook size={20}  className="sidebar-icon" />My Orders</summary>
        <ul class="submenu">
          <li><Link to="/userorders"><BsFillBookmarksFill size={20} className="sidebar-icon" />All Orders</Link></li>
          <li><Link to="/usercompleteorders"><BsBookmarkCheckFill size={20} className="sidebar-icon" />Completed Orders</Link></li>
          <li><Link to="/usercancelorders"><BsBookmarkXFill size={20} className="sidebar-icon" />Cancelled Orders</Link></li>
        </ul>
      </details>
    </li>
     <li><Link to="/profileuser"><CgProfile size={20}  className="sidebar-icon" />Profile</Link></li>
    <li><Link to="/login"><FaSignOutAlt size={20}  className="sidebar-icon" />Log Out</Link></li>
  </ul>
</div>

  )
}


