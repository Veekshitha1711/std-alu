const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  getOrCreateChat,
  getChat,
  getUserChats,
  getMessages,
  sendMessage,
} = require("../controllers/chatController");

// Get or create chat (student initiates with alumni)
router.post("/student/:alumniId", protect, getOrCreateChat);

// Get user's chats
router.get("/", protect, getUserChats);
router.get("/alumni", protect, getUserChats); // Alias for alumni dashboard

// Get specific chat
router.get("/:chatId", protect, getChat);

// Get messages for a chat
router.get("/:chatId/messages", protect, getMessages);

// Send message (REST fallback, but Socket.IO is preferred)
router.post("/:chatId/messages", protect, sendMessage);

module.exports = router;
