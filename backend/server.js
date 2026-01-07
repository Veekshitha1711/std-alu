const http = require("http");
const { Server } = require("socket.io");
const app = require("./src/app");
const setupSocketServer = require("./src/socket/socketServer");

const PORT = process.env.PORT || 5000;

// Create HTTP server
const server = http.createServer(app);

// Setup Socket.IO
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // Vite default port
    methods: ["GET", "POST"],
    credentials: true,
  },
});

// Initialize Socket.IO server
setupSocketServer(io);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Socket.IO server initialized`);
});
