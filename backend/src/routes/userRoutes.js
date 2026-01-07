const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const User = require("../models/User");

// GET /api/users/me - current user profile
router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// PUT /api/users/me - update profile and set role (student | alumni)
router.put("/me", protect, async (req, res) => {
  try {
    const {
      name,
      bio,
      department,
      graduationYear,
      role, // expected student | alumni
      expertise,
      currentCompany,
      jobTitle,
      yearsOfExperience,
      linkedinUrl,
      areaOfInterest,
      yearOfStudy,
    } = req.body;

    // Only allow changing to student or alumni
    if (role && !["student", "alumni"].includes(role)) {
      return res.status(400).json({ message: "Invalid role selection" });
    }

    const updateData = {
      name,
      bio,
      department,
      graduationYear,
      currentCompany,
      jobTitle,
      yearsOfExperience,
      linkedinUrl,
      yearOfStudy,
    };

    if (Array.isArray(expertise)) updateData.expertise = expertise;
    if (Array.isArray(areaOfInterest)) updateData.areaOfInterest = areaOfInterest;

    // Handle role transition: pending -> student/alumni. Alumni requires approval reset.
    if (role) {
      updateData.role = role;
      if (role === "alumni") {
        updateData.isApproved = false;
      } else if (role === "student") {
        updateData.isApproved = true; // students don't require approval
      }
    }

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updateData, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!updatedUser) return res.status(404).json({ message: "User not found" });

    res.json({
      message: "Profile updated",
      user: updatedUser,
    });
  } catch (error) {
    console.error(error);
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: "Server error" });
  }
});

// Get approved alumni list (students and alumni can see this)
router.get("/alumni/approved/list", protect, async (req, res) => {
  try {
    const alumni = await User.find({
      role: "alumni",
      isApproved: true,
    }).select("-password");

    res.json(alumni);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get user by ID (authenticated users)
router.get("/:userId", protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
