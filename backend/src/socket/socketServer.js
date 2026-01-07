const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Chat = require("../models/Chat");
const Message = require("../models/Message");

/**
 * Socket.IO Server Setup
 * 
 * Handles real-time chat functionality:
 * - User authentication via JWT
 * - Join chat rooms
 * - Send/receive messages
 * - Handle disconnections
 */
const setupSocketServer = (io) => {
  // Authentication middleware for Socket.IO
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error("Authentication error: No token provided"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select("-password");

      if (!user) {
        return next(new Error("Authentication error: User not found"));
      }

      socket.userId = user._id.toString();
      socket.userRole = user.role;
      next();
    } catch (error) {
      next(new Error("Authentication error: Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.userId}`);

    // Join user's personal room
    socket.join(`user:${socket.userId}`);

    // Join a specific chat room
    socket.on("joinChat", async (chatId) => {
      try {
        const chat = await Chat.findById(chatId);

        if (!chat) {
          socket.emit("error", { message: "Chat not found" });
          return;
        }

        // Verify user is part of this chat
        if (
          chat.studentId.toString() !== socket.userId &&
          chat.alumniId.toString() !== socket.userId
        ) {
          socket.emit("error", { message: "Access denied" });
          return;
        }

        socket.join(`chat:${chatId}`);
        socket.emit("joinedChat", { chatId });
        console.log(`User ${socket.userId} joined chat ${chatId}`);
      } catch (error) {
        console.error("Error joining chat:", error);
        socket.emit("error", { message: "Failed to join chat" });
      }
    });

    // Send message
    socket.on("sendMessage", async (data) => {
      try {
        const { chatId, text } = data;

        if (!chatId || !text) {
          socket.emit("error", { message: "Chat ID and message text required" });
          return;
        }

        const chat = await Chat.findById(chatId);
        if (!chat) {
          socket.emit("error", { message: "Chat not found" });
          return;
        }

        // Verify user is part of this chat
        const receiverId =
          chat.studentId.toString() === socket.userId
            ? chat.alumniId
            : chat.studentId;

        if (
          chat.studentId.toString() !== socket.userId &&
          chat.alumniId.toString() !== socket.userId
        ) {
          socket.emit("error", { message: "Access denied" });
          return;
        }

        // Create message
        const message = await Message.create({
          chatId,
          senderId: socket.userId,
          receiverId,
          text,
        });

        // Update chat's last message
        chat.lastMessage = text;
        chat.lastMessageAt = new Date();
        await chat.save();

        await message.populate("senderId", "email name");

        // Emit to all users in the chat room
        io.to(`chat:${chatId}`).emit("newMessage", message);

        // Also notify receiver if they're not in the chat room
        io.to(`user:${receiverId}`).emit("newMessageNotification", {
          chatId,
          message,
        });

        console.log(`Message sent in chat ${chatId} by user ${socket.userId}`);
      } catch (error) {
        console.error("Error sending message:", error);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    // Handle typing indicator
    socket.on("typing", (data) => {
      const { chatId } = data;
      socket.to(`chat:${chatId}`).emit("userTyping", {
        userId: socket.userId,
        isTyping: true,
      });
    });

    socket.on("stopTyping", (data) => {
      const { chatId } = data;
      socket.to(`chat:${chatId}`).emit("userTyping", {
        userId: socket.userId,
        isTyping: false,
      });
    });

    // Handle disconnection
    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.userId}`);
    });

    // Handle errors
    socket.on("error", (error) => {
      console.error("Socket error:", error);
    });
  });

  return io;
};

module.exports = setupSocketServer;
