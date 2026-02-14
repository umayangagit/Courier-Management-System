const mongoose = require("mongoose");

const deliverychargesameSchema = new mongoose.Schema({
  sameDistrict: { type: Number, required: true },   // ex: 400
  sameProvince: { type: Number, required: true },   // ex: 500
});

module.exports = mongoose.model("DeliveryChargeSame", deliverychargesameSchema);
