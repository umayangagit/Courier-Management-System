import React from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import "./Map.css";

// Icons
import riderIconImg from "../assests/warehouse.png";
import dHubIconImg from "../assests/d-warehouse.png";

// =====================
// HUBS (your main 9)
// =====================
const riders = [
  { id: 1, name: "Western Hub – Colombo", lastLocation: { lat: 6.9271, lng: 79.8612 } },
  { id: 2, name: "Central Hub – Kandy", lastLocation: { lat: 7.2906, lng: 80.6337 } },
  { id: 3, name: "Southern Hub – Matara", lastLocation: { lat: 5.9482, lng: 80.5355 } },
  { id: 4, name: "Uva Hub – Badulla", lastLocation: { lat: 6.986, lng: 81.056 } },
  { id: 5, name: "Sabaragamuwa Hub – Kegalle", lastLocation: { lat: 6.9525, lng: 80.424 } },
  { id: 6, name: "North Western Hub – Kurunegala", lastLocation: { lat: 7.4869, lng: 80.3646 } },
  { id: 7, name: "North Central Hub – Anuradhapura", lastLocation: { lat: 8.3114, lng: 80.4037 } },
  { id: 8, name: "Northern Hub – Vavuniya", lastLocation: { lat: 9.1355, lng: 80.4036 } },
  { id: 9, name: "Eastern Hub – Batticaloa", lastLocation: { lat: 7.7308, lng: 81.6923 } },
];

// ============================
// 16 DISTRICT CENTERS (dHub)
// Excluding the 9 hubs above
// ============================
const districtCenters = [
  { name: "Gampaha District Center", lat: 7.0917, lng: 79.9995 },
  { name: "Kalutara District Center", lat: 6.5854, lng: 79.9607 },
  { name: "Galle District Center", lat: 6.0535, lng: 80.2210 },
  { name: "Hambantota District Center", lat: 6.1249, lng: 81.1011 },
  { name: "Ratnapura District Center", lat: 6.7056, lng: 80.3847 },
  { name: "Monaragala District Center", lat: 6.8710, lng: 81.3500 },
  { name: "Ampara District Center", lat: 7.2975, lng: 81.6820 },
  { name: "Trincomalee District Center", lat: 8.5878, lng: 81.2152 },
  { name: "Polonnaruwa District Center", lat: 7.9403, lng: 81.0188 },
  { name: "Mullaitivu District Center", lat: 9.2676, lng: 80.8144 },
  { name: "Kilinochchi District Center", lat: 9.3960, lng: 80.3990 },
  { name: "Mannar District Center", lat: 8.9770, lng: 79.9040 },
  { name: "Puttalam District Center", lat: 8.0408, lng: 79.8390 },
  { name: "Nuwara Eliya District Center", lat: 6.9708, lng: 80.7829 },
  { name: "Matale District Center", lat: 7.4675, lng: 80.6234 },
  { name: "Jaffna District Center", lat: 9.6615, lng: 80.0255 },
];

// ============================
// FIXED UNIQUE DISTRICT → HUB MAP
// ============================
const districtHubConnections = {
  "Gampaha District Center": "Western Hub – Colombo",
  "Kalutara District Center": "Western Hub – Colombo",
  "Galle District Center": "Southern Hub – Matara",
  "Hambantota District Center": "Southern Hub – Matara",
  "Ratnapura District Center":"Sabaragamuwa Hub – Kegalle",
  "Monaragala District Center": "Uva Hub – Badulla",
  "Ampara District Center": "Eastern Hub – Batticaloa",
  "Trincomalee District Center": "Eastern Hub – Batticaloa",
  "Polonnaruwa District Center": "North Central Hub – Anuradhapura",
  "Jaffna District Center": "Northern Hub – Vavuniya",
  "Kilinochchi District Center": "Northern Hub – Vavuniya",
  "Mullaitivu District Center": "Northern Hub – Vavuniya",
  "Mannar District Center": "Northern Hub – Vavuniya",
  "Puttalam District Center": "North Western Hub – Kurunegala",
  "Matale District Center": "Central Hub – Kandy",
  "Nuwara Eliya District Center": "Central Hub – Kandy",
};

// =====================
// CUSTOM ICONS
// =====================
const riderIcon = L.icon({
  iconUrl: riderIconImg,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  popupAnchor: [0, -45],
});

const dHubIcon = L.icon({
  iconUrl: dHubIconImg,
  iconSize: [19, 19],
  iconAnchor: [10, 10],
  popupAnchor: [0, -45],
});

// =====================
// SRI LANKA BOUNDS
// =====================
const sriLankaBounds = [
  [5.8, 79.4],
  [9.9, 82.1],
];

// =====================
// MAP COMPONENT
// =====================
function FullMap() {
  return (
    <div className="map-wrapper">

      {/* ================= */}
      {/* Map Legend */}
      {/* ================= */}
      <div className="map-legend">
        <h3>CMS Map Routes</h3>
        <ul>
          <li><img src={riderIconImg} alt="hub" /> Warehouse Hub</li>
          <li><img src={dHubIconImg} alt="district" /> District Center</li>
          <li><span className="line-sample" style={{backgroundColor:"yellow"}}></span> District → Hub Connection</li>
          <li><span className="line-sample" style={{backgroundColor:"black"}}></span> Western → Southern Hub</li>
          <li><span className="line-sample" style={{backgroundColor:"brown"}}></span> Western → Eastern Hubs Chain</li>
          <li><span className="line-sample" style={{backgroundColor:"blue"}}></span> Western → Northern Hubs Chain</li>
          <li><span className="line-sample" style={{backgroundColor:"green"}}></span> Central → North Central Hub</li>
        </ul>
      </div>

      <MapContainer
        bounds={sriLankaBounds}
        maxBounds={sriLankaBounds}
        maxBoundsViscosity={1.0}
        scrollWheelZoom={true}
        className="full-map"
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {/* HUB LOCATIONS */}
        {riders.map((hub) => (
          <Marker
            key={hub.id}
            position={[hub.lastLocation.lat, hub.lastLocation.lng]}
            icon={riderIcon}
          >
            <Popup>
              <b>{hub.name}</b><br />
              Main Warehouse Hub
            </Popup>
          </Marker>
        ))}

        {/* DISTRICT CENTERS */}
        {districtCenters.map((d, index) => (
          <Marker
            key={index}
            position={[d.lat, d.lng]}
            icon={dHubIcon}
          >
            <Popup>
              <b>{d.name}</b><br />
              District Center
            </Popup>
          </Marker>
        ))}

        {/* DISTRICT → HUB CONNECTIONS (yellow) */}
        {districtCenters.map((d, index) => {
          const hubName = districtHubConnections[d.name];
          const hub = riders.find((h) => h.name === hubName);
          if (!hub) return null;
          return (
            <Polyline
              key={"line-" + index}
              positions={[
                [d.lat, d.lng],
                [hub.lastLocation.lat, hub.lastLocation.lng],
              ]}
              pathOptions={{
                color: "yellow",
                weight: 2,
                opacity: 0.85,
              }}
            />
          );
        })}

        {/* HUB → HUB CONNECTIONS */}
        {/* Black: Western → Southern */}
        <Polyline
          positions={[
            [riders.find(h => h.name === "Western Hub – Colombo").lastLocation.lat,
             riders.find(h => h.name === "Western Hub – Colombo").lastLocation.lng],
            [riders.find(h => h.name === "Southern Hub – Matara").lastLocation.lat,
             riders.find(h => h.name === "Southern Hub – Matara").lastLocation.lng],
          ]}
          pathOptions={{ color: "black", weight: 4, opacity: 0.85 }}
        />

        {/* Orange: Western → Sabaragamuwa → Central → Uva → Eastern */}
        <Polyline
          positions={[
            [riders.find(h => h.name === "Western Hub – Colombo").lastLocation.lat,
             riders.find(h => h.name === "Western Hub – Colombo").lastLocation.lng],
            [riders.find(h => h.name === "Sabaragamuwa Hub – Kegalle").lastLocation.lat,
             riders.find(h => h.name === "Sabaragamuwa Hub – Kegalle").lastLocation.lng],
            [riders.find(h => h.name === "Central Hub – Kandy").lastLocation.lat,
             riders.find(h => h.name === "Central Hub – Kandy").lastLocation.lng],
            [riders.find(h => h.name === "Uva Hub – Badulla").lastLocation.lat,
             riders.find(h => h.name === "Uva Hub – Badulla").lastLocation.lng],
            [riders.find(h => h.name === "Eastern Hub – Batticaloa").lastLocation.lat,
             riders.find(h => h.name === "Eastern Hub – Batticaloa").lastLocation.lng],
          ]}
          pathOptions={{ color: "brown", weight: 4, opacity: 0.85 }}
        />

        {/* Blue: Western → North Western → North Central → Northern */}
        <Polyline
          positions={[
            [riders.find(h => h.name === "Western Hub – Colombo").lastLocation.lat,
             riders.find(h => h.name === "Western Hub – Colombo").lastLocation.lng],
            [riders.find(h => h.name === "North Western Hub – Kurunegala").lastLocation.lat,
             riders.find(h => h.name === "North Western Hub – Kurunegala").lastLocation.lng],
            [riders.find(h => h.name === "North Central Hub – Anuradhapura").lastLocation.lat,
             riders.find(h => h.name === "North Central Hub – Anuradhapura").lastLocation.lng],
            [riders.find(h => h.name === "Northern Hub – Vavuniya").lastLocation.lat,
             riders.find(h => h.name === "Northern Hub – Vavuniya").lastLocation.lng],
          ]}
          pathOptions={{ color: "blue", weight: 4, opacity: 0.85 }}
        />

        {/* Green: Central → North Central */}
        <Polyline
          positions={[
            [riders.find(h => h.name === "Central Hub – Kandy").lastLocation.lat,
             riders.find(h => h.name === "Central Hub – Kandy").lastLocation.lng],
            [riders.find(h => h.name === "North Central Hub – Anuradhapura").lastLocation.lat,
             riders.find(h => h.name === "North Central Hub – Anuradhapura").lastLocation.lng],
          ]}
          pathOptions={{ color: "green", weight: 4, opacity: 0.85 }}
        />

      </MapContainer>

    </div>
  );
}

export default FullMap;