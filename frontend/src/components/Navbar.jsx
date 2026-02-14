import React from 'react';
import './Navbar.css';
import logo from "../assests/logo.png";

export default function Navbar() {
  return (
    <div>
        <div className="nav-bar">
            <div className="logo">
                <img src={logo} alt="Logo" className="logo" />
            </div>

            <div className="nav-bar-caption">
                <h2>Courier Management System</h2>
            </div>
        </div>
    </div>
  )
}
