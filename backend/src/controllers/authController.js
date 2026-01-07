const User = require("../models/User");
const jwt = require("jsonwebtoken");

// Generate JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

// Register User - simplified: role defaults to "pending"
const registerUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const user = await User.create({ email, password, role: "pending" });

    res.status(201).json({
      _id: user._id,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
      isApproved: user.isApproved,
    });
  } catch (error) {
    console.error(error);
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: "Server error" });
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    res.status(200).json({
      _id: user._id,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
      isApproved: user.isApproved,
      name: user.name,
      department: user.department,
      graduationYear: user.graduationYear,
      bio: user.bio,
      expertise: user.expertise,
      areaOfInterest: user.areaOfInterest,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get current user info (for refreshing user data)
const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({
      _id: user._id,
      email: user.email,
      role: user.role,
      isApproved: user.isApproved,
      name: user.name,
      bio: user.bio,
      department: user.department,
      graduationYear: user.graduationYear,
      expertise: user.expertise,
      currentCompany: user.currentCompany,
      jobTitle: user.jobTitle,
      yearsOfExperience: user.yearsOfExperience,
      linkedinUrl: user.linkedinUrl,
      areaOfInterest: user.areaOfInterest,
      yearOfStudy: user.yearOfStudy,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { registerUser, loginUser, getCurrentUser };
