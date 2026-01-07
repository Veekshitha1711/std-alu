const Chat = require("../models/Chat");
const Message = require("../models/Message");
const User = require("../models/User");
const mongoose = require("mongoose");

// Get or create chat between student and alumni
const getOrCreateChat = async (req, res) => {
  try {
    const { alumniId } = req.params;
    
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    
    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(alumniId)) {
      return res.status(400).json({ message: "Invalid alumni ID format" });
    }
    
    const studentId = req.user._id;

    // Verify user is student
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Only students can initiate chats" });
    }

    // Verify alumni exists and is approved
    const alumni = await User.findById(alumniId);
    if (!alumni) {
      return res.status(404).json({ message: "Alumni not found" });
    }
    
    if (alumni.role !== "alumni") {
      return res.status(400).json({ message: "User is not an alumni" });
    }
    
    if (!alumni.isApproved) {
      return res.status(403).json({ message: "Alumni is not approved yet" });
    }

    // Find or create chat
    let chat = await Chat.findOne({ studentId, alumniId });

    if (!chat) {
      try {
        chat = await Chat.create({ studentId, alumniId });
      } catch (createError) {
        // If duplicate key error, try to find the chat again
        if (createError.code === 11000) {
          chat = await Chat.findOne({ studentId, alumniId });
        } else {
          throw createError;
        }
      }
    }

    // Populate user details
    await chat.populate("studentId", "email name");
    await chat.populate("alumniId", "email name");

    res.json(chat);
  } catch (error) {
    console.error("Error in getOrCreateChat:", error);
    res.status(500).json({ 
      message: "Server error",
      error: process.env.NODE_ENV === "development" ? error.message : undefined
    });
  }
};

// Get chat by ID
const getChat = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user._id;

    const chat = await Chat.findById(chatId)
      .populate("studentId", "email name")
      .populate("alumniId", "email name");

    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    // Verify user is part of this chat
    if (
      chat.studentId._id.toString() !== userId.toString() &&
      chat.alumniId._id.toString() !== userId.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json(chat);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get user's chats
const getUserChats = async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;

    let chats;
    if (userRole === "student") {
      chats = await Chat.find({ studentId: userId })
        .populate("alumniId", "email name")
        .sort({ lastMessageAt: -1 });
    } else if (userRole === "alumni") {
      chats = await Chat.find({ alumniId: userId })
        .populate("studentId", "email name")
        .sort({ lastMessageAt: -1 });
    } else {
      return res.status(403).json({ message: "Invalid role" });
    }

    res.json(chats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get messages for a chat
const getMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user._id;

    // Verify user has access to this chat
    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    if (
      chat.studentId.toString() !== userId.toString() &&
      chat.alumniId.toString() !== userId.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    const messages = await Message.find({ chatId })
      .populate("senderId", "email name")
      .sort({ createdAt: 1 })
      .limit(100); // Limit to last 100 messages

    res.json(messages);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Send message (used by Socket.IO, but also available via REST)
const sendMessage = async (req, res) => {
  try {
    const { chatId, text } = req.body;
    const senderId = req.user._id;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    // Verify user is part of this chat
    const receiverId =
      chat.studentId.toString() === senderId.toString()
        ? chat.alumniId
        : chat.studentId;

    if (
      chat.studentId.toString() !== senderId.toString() &&
      chat.alumniId.toString() !== senderId.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    const message = await Message.create({
      chatId,
      senderId,
      receiverId,
      text,
    });

    // Update chat's last message
    chat.lastMessage = text;
    chat.lastMessageAt = new Date();
    await chat.save();

    await message.populate("senderId", "email name");

    res.status(201).json(message);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  getOrCreateChat,
  getChat,
  getUserChats,
  getMessages,
  sendMessage,
};
