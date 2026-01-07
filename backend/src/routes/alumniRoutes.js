const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const User = require("../models/User");

/**
 * GET /api/alumni
 * Get approved alumni with required expertise filter for students
 * Query params: ?expertise=Web Development
 */
router.get("/", protect, async (req, res) => {
  try {
    const { expertise } = req.query;
    const userRole = req.user.role;

    // Students must provide expertise filter
    if (userRole === "student" && !expertise) {
      return res.status(400).json({ 
        message: "Please select an area of interest to search for alumni" 
      });
    }

    // Build query for approved alumni
    const query = {
      role: "alumni",
      isApproved: true,
    };

    // Add expertise filter - required for students, optional for others
    if (expertise) {
      query.expertise = { $in: [expertise] };
    }

    const alumni = await User.find(query)
      .select("-password")
      .sort({ email: 1 });

    res.json(alumni);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * PUT /api/alumni/profile
 * Update alumni profile (skills, job info, bio)
 */
router.put("/profile", protect, async (req, res) => {
  try {
    // Only alumni can update their profile
    if (req.user.role !== "alumni") {
      return res.status(403).json({ message: "Only alumni can update their profile" });
    }

    const { 
      name, 
      degree, 
      graduationYear, 
      contact, 
      expertise, 
      currentJob, 
      company, 
      jobTitle, 
      bio, 
      skills 
    } = req.body;

    // Build update object with only provided fields
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (degree !== undefined) updateData.degree = degree;
    if (graduationYear !== undefined) updateData.graduationYear = graduationYear;
    if (contact !== undefined) updateData.contact = contact;
    if (expertise !== undefined) updateData.expertise = expertise;
    if (currentJob !== undefined) updateData.currentJob = currentJob;
    if (company !== undefined) updateData.company = company;
    if (jobTitle !== undefined) updateData.jobTitle = jobTitle;
    if (bio !== undefined) updateData.bio = bio;
    if (skills !== undefined) updateData.skills = skills;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      message: "Profile updated successfully",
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

/**
 * GET /api/alumni/profile
 * Get current alumni profile
 */
router.get("/profile", protect, async (req, res) => {
  try {
    // Only alumni can view their profile
    if (req.user.role !== "alumni") {
      return res.status(403).json({ message: "Only alumni can view their profile" });
    }

    const user = await User.findById(req.user._id).select("-password");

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
