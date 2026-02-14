
// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();
connectDB();

app.use(cors({
  origin: process.env.FRONTEND_URL || '*'
}));
app.use(express.json());

app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/staff', require('./routes/staffRoutes'));
app.use('/api/rider', require('./routes/riderRoutes'));
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/addpickup', require('./routes/addpickupRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use("/api/provincialhub", require("./routes/provincialHubRoutes"));
app.use("/api/districthub", require("./routes/districtHubRoutes"));
app.use("/api/vehicle", require("./routes/vehicleRoutes"));
app.use("/api/route", require("./routes/routeRoutes"));
app.use("/api/charge", require("./routes/deliveryChargeSameRoutes"));
app.use("/api/status", require("./routes/statusRoutes"));

// generic error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));