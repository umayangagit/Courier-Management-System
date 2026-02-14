import React, { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import Layout from "./Layout";
import "./DashboardAdmin.css";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function UserDashboard() {
  const [pickups, setPickups] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/addpickup/myorders", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((res) => res.json())
      .then((data) => setPickups(data.data || []));
  }, []);

  const totalPickups = pickups.length || 1;

  const statusCounts = pickups.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {});

  const allStatuses = [
    "Completed",
    "Cancelled",
  ];

  const statusColors = {
    Completed: "#00b200",
    Cancelled: "#ff3838",
  };

  // ---------------- LAST 12 MONTHS ----------------------
  const months = [];
  const now = new Date();

  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      label: d.toLocaleString("en-US", { month: "short" }),
      year: d.getFullYear(),
      month: d.getMonth(),
    });
  }

  const monthlyCounts = Array(12).fill(0);

  pickups.forEach((p) => {
    if (!p.createdAt) return;

    const date = new Date(p.createdAt);
    const m = date.getMonth();
    const y = date.getFullYear();

    months.forEach((monthObj, index) => {
      if (monthObj.year === y && monthObj.month === m) {
        monthlyCounts[index]++;
      }
    });
  });

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { font: { size: 12 } } },
    },
    scales: {
      x: { ticks: { font: { size: 12 } } },
      y: { beginAtZero: true, ticks: { font: { size: 12 } } },
    },
  };

  return (
    <div className="page-layout">
      <Layout />

      <div className="dashboard-container">

        {/* TOP CARDS */}
        <div className="cards-grid-user">

          <div className="card-box-user">
            <div className="progress-ring-user" style={{ "--p": 100, "--c": "#ffff00" }}>
              <div className="circle-inner-user">100%</div>
            </div>
            <p className="p-status">Total Orders</p>
            <h2>{totalPickups}</h2>
          </div>

          {allStatuses.map((status) => {
            const count = statusCounts[status] || 0;
            const percent = Math.round((count / totalPickups) * 100);
            return (
              <div className="card-box-user" key={status}>
                <div
                  className="progress-ring-user"
                  style={{ "--p": percent, "--c": statusColors[status] }}
                >
                  <div className="circle-inner-user">{percent}%</div>
                </div>
                <p className="p-status">{status}</p>
                <h2>{count}</h2>
              </div>
            );
          })}
        </div>

        {/* CHART SECTION - LAST 12 MONTHS */}
        <div className="charts-section-user">

          <Bar
            data={{
                labels: months.map((m) => m.label),
                datasets: [
                {
                    label: "Total Orders",
                    backgroundColor: "#FFD700",
                    data: monthlyCounts,
                },
                {
                    label: "Completed Orders",
                    backgroundColor: "#00b200",
                    data: months.map((m) =>
                    pickups.filter(
                        (p) =>
                        p.status === "Completed" &&
                        new Date(p.createdAt).getFullYear() === m.year &&
                        new Date(p.createdAt).getMonth() === m.month
                    ).length
                    ),
                },
                {
                    label: "Cancelled Orders",
                    backgroundColor: "#ff4d4d", // red color for cancelled
                    data: months.map((m) =>
                    pickups.filter(
                        (p) =>
                        p.status === "Cancelled" &&
                        new Date(p.createdAt).getFullYear() === m.year &&
                        new Date(p.createdAt).getMonth() === m.month
                    ).length
                    ),
                },
                ],
            }}
            options={barOptions}
            height={300}

            />


        </div>
      </div>
    </div>
  );
}
