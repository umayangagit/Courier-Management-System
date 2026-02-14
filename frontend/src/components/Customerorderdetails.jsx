import React, { useEffect, useState } from "react";
import "./Customerorderdetails.css";
import { toast } from "react-toastify";

export default function CustomerOrderDetails() {
    const [pickups, setPickups] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPickups = async () => {
            try {
                const token = localStorage.getItem("token");
                const res = await fetch("http://localhost:5000/api/addpickup/pickupdetails", {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                });
                const data = await res.json();
                if (res.ok) setPickups(data.data);
                else toast.error(data.message || "Failed to fetch pickups");
            } catch (err) {
                console.error(err);
                toast.error("Server not responding");
            } finally {
                setLoading(false);
            }
        };
        fetchPickups();
    }, []);

    if (loading) return <p>Loading pickups...</p>;
    if (pickups.length === 0) return <p>No pickups found.</p>;

    return (
        <div className="pickup-details-container">
            <h2>My Order Details</h2>
            <table className="pickup-table">
                <thead>
                    <tr>
                        <th>No</th>
                        <th>Order Id</th>
                        <th>Tracking ID</th>
                        <th>Delivery Date</th>
                        <th>Rider ID</th>
                        <th>Rider Name</th>
                        <th>Rider Tel</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {[...pickups].reverse().map((order, idx) => (
                        <tr key={order._id}>
                            <td>{idx + 1}</td>
                            <td>{order.no}</td>
                            <td>{order._id}</td>
                            <td>{order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString() : "-"}</td>
                            <td>{order.riderId || "-"}</td>
                            <td>{order.riderName || (order.riderDetails?.fullname ?? "-")}</td>
                            <td>{order.riderTel || (order.riderDetails?.tele ?? "-")}</td>
                            <td>
                                {["complete", "pending", "on progress", "cancelled"].includes(order.status) ? (
                                    <span className={`status-${order.status.replace(" ", "")}`}>{order.status}</span>
                                ) : (
                                    <span>{order.status || "-"}</span>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {/* Footer */}
            
        </div>
        
        
    );
}
