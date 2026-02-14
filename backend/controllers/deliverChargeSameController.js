const DeilveryChargeSame = require("../models/deliveryChargeSameModel");

// Get global charges
exports.getCharges = async (req, res) => {
  try {
    const charges = await DeilveryChargeSame.findOne();
    if (!charges) {
      return res.status(404).json({ message: "Charges not found" });
    }
    res.status(200).json(charges);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add charges (only if none exist)
exports.addCharges = async (req, res) => {
  try {
    const { sameDistrict, sameProvince } = req.body;

    const existing = await DeilveryChargeSame.findOne();
    if (existing) {
      return res.status(400).json({ message: "Charges already exist. Use update instead." });
    }

    const newCharges = new DeilveryChargeSame({ sameDistrict, sameProvince });
    await newCharges.save();
    res.status(201).json({ message: "Charges added successfully", data: newCharges });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update charges
exports.updateCharges = async (req, res) => {
  try {
    const { sameDistrict, sameProvince } = req.body;

    const charges = await DeilveryChargeSame.findOne();
    if (!charges) {
      return res.status(404).json({ message: "Charges not found" });
    }

    charges.sameDistrict = sameDistrict ?? charges.sameDistrict;
    charges.sameProvince = sameProvince ?? charges.sameProvince;

    await charges.save();
    res.status(200).json({ message: "Charges updated successfully", data: charges });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
