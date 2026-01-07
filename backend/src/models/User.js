const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },

    // Role lifecycle: pending -> student | alumni | admin
    role: { type: String, enum: ["pending", "student", "alumni", "admin"], default: "pending", required: true },
    isApproved: { type: Boolean, default: false }, // only relevant for alumni

    // Common profile fields
    name: { type: String },
    bio: { type: String },
    department: { type: String },
    graduationYear: { type: Number },

    // Alumni-only fields
    expertise: { type: [String], default: [] },
    currentCompany: { type: String },
    jobTitle: { type: String },
    yearsOfExperience: { type: Number },
    linkedinUrl: { type: String },

    // Student-only fields
    areaOfInterest: { type: [String], default: [] },
    yearOfStudy: { type: Number },
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});
// Compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};


module.exports = mongoose.model("User", userSchema);
