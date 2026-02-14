import React, { useEffect, useState } from "react";
import "./ViewOrderDetails.css";

export default function OrderDetails() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchPickups = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/addpickup/pickupdetails"); 
        const data = await res.json();
        setOrders(data.data);  
      } catch (err) {
        console.error("Error:", err);
      }
    };

    fetchPickups();
  }, []);

  return (
    <div className="order-wrapper">
      {orders.map((order) => (
        <div key={order._id} className="order-card">
          <h2 className="section-title">Details</h2>

          <div className="row">
            <span className="label">Order ID</span>
            <span className="value">{order.orderId}</span>
          </div>

          <div className="row">
            <span className="label">Customer Name</span>
            <span className="value">{order.userId?.fullname}</span>
          </div>

          <div className="row">
            <span className="label">Mobile No</span>
            <span className="value">{order.userId?.tele}</span>
          </div>

          <div className="row">
            <span className="label">NIC NO</span>
            <span className="value">{order.userId?.nic}</span>
          </div>

          <div className="row">
            <span className="label">Customer Email</span>
            <span className="value">{order.userId?.email}</span>
          </div>

          <div className="row">
            <span className="label">District</span>
            <span className="value">{order.userId?.district}</span>
          </div>

          <div className="row">
            <span className="label">Address</span>
            <span className="value">{order.pickupAddress}</span>
          </div>

          <div className="row">
            <span className="label">Pickup Date</span>
            <span className="value">{order.pickupDate}</span>
          </div>

          <div className="row">
            <span className="label">Receiver Name</span>
            <span className="value">{order.receiverName}</span>
          </div>

          <div className="row">
            <span className="label">Receiver Mobile</span>
            <span className="value">{order.receiverMobile}</span>
          </div>

          <div className="row">
            <span className="label">District</span>
            <span className="value">{order.district}</span>
          </div>

          <div className="row">
            <span className="label">Address</span>
            <span className="value">{order.receiverAddress}</span>
          </div>

          <div className="row">
            <span className="label">Tracking Code</span>
            <span className="value">{order.trackingCode}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
