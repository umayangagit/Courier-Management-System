// src/App.js
import { useState } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  Truck,
  Users,
  Clock,
  CheckCircle,
  Loader,
  ClipboardCheck,
} from "lucide-react";

function App() {
  const [active, setActive] = useState("Orders");

  const menu = [
    { name: "Dashboard", icon: <LayoutDashboard size={20} /> },
    { name: "Orders", icon: <ClipboardList size={20} /> },
    { name: "Riders", icon: <Truck size={20} /> },
    { name: "Customers", icon: <Users size={20} /> },
  ];

  const stats = [
    { title: "Recent Orders", value: 35, icon: <Clock size={40} /> },
    { title: "Complete Orders", value: 13, icon: <CheckCircle size={40} /> },
    { title: "In Progress Orders", value: 18, icon: <Loader size={40} /> },
    { title: "View Assigned Orders", value: 24, icon: <ClipboardCheck size={40} /> },
  ];

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="bg-blue-600 text-white flex items-center px-6 py-3 text-xl font-semibold">
        <img
          src="https://cdn-icons-png.flaticon.com/512/2972/2972185.png"
          alt="logo"
          className="w-8 h-8 mr-2"
        />
        Courier Management System
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-56 bg-white shadow-md">
          <ul className="flex flex-col p-4 space-y-3">
            {menu.map((item) => (
              <li
                key={item.name}
                onClick={() => setActive(item.name)}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg cursor-pointer ${
                  active === item.name ? "bg-blue-500 text-white" : "text-gray-700 hover:bg-blue-100"
                }`}
              >
                {item.icon}
                <span>{item.name}</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* Main Content */}
        <main className="flex-1 bg-gray-50 p-6 grid grid-cols-2 gap-6">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="bg-blue-500 text-white rounded-xl shadow-lg flex flex-col items-center justify-center p-6 space-y-3"
            >
              <div className="bg-white text-blue-500 rounded-full p-3 shadow">
                {stat.icon}
              </div>
              <h3 className="text-lg font-medium">{stat.title}</h3>
              <p className="text-3xl font-bold">{stat.value}</p>
            </div>
          ))}
        </main>
      </div>

      {/* Footer */}
      <footer className="bg-blue-600 text-white text-center py-2 text-sm">
        Copyright © 2025 All Rights Reserved. Designed By: Cybertron
      </footer>
    </div>
  );
}

export default App;
