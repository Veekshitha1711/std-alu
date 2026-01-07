const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    alumniId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    lastMessage: {
      type: String,
    },
    lastMessageAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Ensure one chat per student-alumni pair
chatSchema.index({ studentId: 1, alumniId: 1 }, { unique: true });

module.exports = mongoose.model("Chat", chatSchema);
