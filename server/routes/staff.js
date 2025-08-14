// routes/staff.js
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

// ======================
// Staff Schema & Model
// ======================
const staffSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true } // storing normal password (not recommended for real apps)
});

const Staff = mongoose.model("Staff", staffSchema);

// ======================
// 1. Staff Registration
// ======================
router.post("/", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if staff already exists
    const existingStaff = await Staff.findOne({ email });
    if (existingStaff) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // Save new staff
    const newStaff = new Staff({ name, email, password });
    await newStaff.save();

    res.status(201).json({ message: "Staff registered successfully" });
  } catch (error) {
    console.error("Error in /register:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ======================
// 2. Staff Login
// ======================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if staff exists
    const staff = await Staff.findOne({ email });
    if (!staff) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    // Compare passwords (plain text)
    if (staff.password !== password) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    res.status(200).json({ message: "Login successful", staff });
  } catch (error) {
    console.error("Error in /login:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// ======================
// 3. Get All Staff
// ======================
router.get("/", async (req, res) => {
  try {
    const staffList = await Staff.find();
    res.status(200).json(staffList);
  } catch (error) {
    console.error("Error in GET /:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
