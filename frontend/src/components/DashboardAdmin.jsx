import React, { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import LayoutAdmin from "./LayoutAdmin";
import "./DashboardAdmin.css";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function Dashboard() {
  const [pickups, setPickups] = useState([]);
  const [timeframe, setTimeframe] = useState("7days");

  // Fetch pickups
  useEffect(() => {
    fetch("http://localhost:5000/api/addpickup/pickupdetails", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then((res) => res.json())
      .then((data) => setPickups(data.data || []));
  }, []);

  const now = new Date();

  // ------------------------- FILTER PICKUPS BASED ON TIMEFRAME -------------------------
  const filteredPickups = pickups.filter((p) => {
    const created = new Date(p.createdAt);

    if (timeframe === "7days") {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
      return created >= sevenDaysAgo;
    }

    if (timeframe === "12months") {
      const oneYearAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);
      return created >= oneYearAgo;
    }

    if (timeframe === "5years") {
      const fiveYearsAgo = new Date(now.getFullYear() - 4, 0, 1);
      return created >= fiveYearsAgo;
    }

    return true;
  });

  // ------------------------- COUNTS FOR CARDS -------------------------
  const totalPickups = filteredPickups.length || 1;

  const statusCounts = filteredPickups.reduce((acc, p) => {
    acc[p.status] = (acc[p.status] || 0) + 1;
    return acc;
  }, {});

  const allStatuses = [
    "Pending",
    "Assigned",
    "Picked-Up",
    "At Warehouse Hub",
    "In-Transit",
    "At Final Warehouse Hub",
    "Out For Delivery",
    "Completed",
    "Cancelled",
  ];

  const statusColors = {
    Pending: "#ffb800",
    Assigned: "#0096FF",
    "Picked-Up": "#a200ff",
    "At Warehouse Hub": "#0058ff",
    "In-Transit": "#00a4a4",
    "At Final Warehouse Hub": "lightblue",
    "Out For Delivery": "#ff0783",
    Completed: "#00b200",
    Cancelled: "#ff3838",
  };

  // ------------------------- DONUT OPTIONS (REMEMBERED EXACT) -------------------------
  const donutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { font: { size: 12 } } }
    }
  };

  // ------------------------- CHART DATA GENERATION -------------------------
  let labels = [];
  let totalData = [];
  let completedData = [];
  let cancelledData = [];

  if (timeframe === "7days") {
    const last7Dates = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split("T")[0];
    });

    labels = last7Dates.map((d) => {
      const dateObj = new Date(d);
      return dateObj.toLocaleDateString("en-US", { weekday: "short" });
    });

    totalData = last7Dates.map(
      (d) =>
        pickups.filter(
          (p) => new Date(p.createdAt).toISOString().split("T")[0] === d
        ).length
    );

    completedData = last7Dates.map(
      (d) =>
        pickups.filter(
          (p) =>
            p.status === "Completed" &&
            new Date(p.createdAt).toISOString().split("T")[0] === d
        ).length
    );

    cancelledData = last7Dates.map(
      (d) =>
        pickups.filter(
          (p) =>
            p.status === "Cancelled" &&
            new Date(p.createdAt).toISOString().split("T")[0] === d
        ).length
    );
  }

  if (timeframe === "12months") {
    const months = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        year: d.getFullYear(),
        month: d.getMonth(),
        label: d.toLocaleString("en-US", { month: "short" }),
      });
    }

    labels = months.map((m) => m.label);

    totalData = months.map(
      (m) =>
        pickups.filter(
          (p) =>
            new Date(p.createdAt).getFullYear() === m.year &&
            new Date(p.createdAt).getMonth() === m.month
        ).length
    );

    completedData = months.map(
      (m) =>
        pickups.filter(
          (p) =>
            p.status === "Completed" &&
            new Date(p.createdAt).getFullYear() === m.year &&
            new Date(p.createdAt).getMonth() === m.month
        ).length
    );

    cancelledData = months.map(
      (m) =>
        pickups.filter(
          (p) =>
            p.status === "Cancelled" &&
            new Date(p.createdAt).getFullYear() === m.year &&
            new Date(p.createdAt).getMonth() === m.month
        ).length
    );
  }

  if (timeframe === "5years") {
    const years = [];
    for (let i = 4; i >= 0; i--) {
      years.push(now.getFullYear() - i);
    }

    labels = years.map(String);

    totalData = years.map(
      (y) =>
        pickups.filter((p) => new Date(p.createdAt).getFullYear() === y).length
    );

    completedData = years.map(
      (y) =>
        pickups.filter(
          (p) =>
            p.status === "Completed" &&
            new Date(p.createdAt).getFullYear() === y
        ).length
    );

    cancelledData = years.map(
      (y) =>
        pickups.filter(
          (p) =>
            p.status === "Cancelled" &&
            new Date(p.createdAt).getFullYear() === y
        ).length
    );
  }

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { font: { size: 12 } } } },
    scales: {
      x: { ticks: { font: { size: 12 } }, grid: { drawTicks: false } },
      y: { beginAtZero: true, ticks: { font: { size: 12 } } },
    },
  };

  return (
    <div className="page-layout">
      <LayoutAdmin />

      <div className="dashboard-container">

        {/* ---------------- TIMEFRAME SELECT ---------------- */}
        <div className="timeframe-container">
    <label htmlFor="timeframe">Select Timeframe:</label>
    <select id="timeframe" value={timeframe} onChange={(e) => setTimeframe(e.target.value)}>
      <option value="7days">Last 7 Days</option>
      <option value="12months">Last 12 Months</option>
      <option value="5years">Last 5 Years</option>
    </select>
</div>



        {/* ---------------- CARDS GRID ---------------- */}
        <div className="cards-grid">
          <div className="card-box">
            <div className="progress-ring" style={{ "--p": 100, "--c": "#ffff00" }}>
              <div className="circle-inner">100%</div>
            </div>
            <h3>Total Orders</h3>
            <h2>{totalPickups}</h2>
          </div>

          {allStatuses.map((status) => {
            const count = statusCounts[status] || 0;
            const percent = Math.round((count / totalPickups) * 100);

            return (
              <div className="card-box" key={status}>
                <div
                  className="progress-ring"
                  style={{ "--p": percent, "--c": statusColors[status] }}
                >
                  <div className="circle-inner">{percent}%</div>
                </div>
                <h3>{status}</h3>
                <h2>{count}</h2>
              </div>
            );
          })}
        </div>

        {/* ---------------- BAR + DONUT SECTION ---------------- */}
        <div className="charts-section">

          {/* ---------------- BAR CHART ---------------- */}
          <div className="bar-chart">
            <Bar
              data={{
                labels: labels,
                datasets: [
                  { label: "Total Orders", backgroundColor: "#FFD700", data: totalData },
                  { label: "Completed Orders", backgroundColor: "#00b200", data: completedData },
                  { label: "Cancelled Orders", backgroundColor: "#ff3838", data: cancelledData },
                ],
              }}
              options={barOptions}
              height={300}
            />
          </div>

          {/* ---------------- DOUGHNUT CHART (REMEMBERED EXACT) ---------------- */}
          <div className="donut-chart">
            <Doughnut
              data={{
                labels: allStatuses,
                datasets: [
                  {
                    data: allStatuses.map((status) => statusCounts[status] || 0),
                    backgroundColor: allStatuses.map((status) => statusColors[status]),
                  },
                ],
              }}
              options={{
                ...donutOptions,
                cutout: "60%",
                plugins: {
                  legend: {
                    position: "bottom",
                    labels: {
                      boxWidth: 10,
                      boxHeight: 10,
                      gap: 40,
                      padding: 16,
                      font: { size: 9 },
                    },
                  },
                },
              }}
              height={264}
            />
            <div className="donut-center">
              {totalPickups}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
