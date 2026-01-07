const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

// Approve alumni (Admin only)
router.patch("/approve/:id", protect, admin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user || user.role !== "alumni") {
      return res.status(404).json({ message: "Alumni not found" });
    }

    user.isApproved = true;
    await user.save();

    res.json({ message: `Alumni ${user.email} approved successfully` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// List all users (Admin only)
router.get("/users", protect, admin, async (req, res) => {
  try {
    const users = await User.find({});
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Create new admin (Admin only)
router.post("/create-admin", protect, admin, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const adminUser = await User.create({ email, password, role: "admin" });

    res.status(201).json({
      _id: adminUser._id,
      email: adminUser.email,
      role: adminUser.role,
      message: "Admin created successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
