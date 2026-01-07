# STD-ALU Installation Guide

## Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

## Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Install Socket.IO (required for real-time chat):**
   ```bash
   npm install socket.io
   ```

4. **Create `.env` file in backend directory:**
   ```env
   PORT=5000
   JWT_SECRET=your_super_secret_jwt_key_here
   MONGO_URI=your_mongodb_atlas_connection_string
   ```

5. **Start the backend server:**
   ```bash
   npm start
   # or for development with auto-reload:
   npm run dev
   ```

   The server will run on `http://localhost:5000`

## Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Install Socket.IO client (required for real-time chat):**
   ```bash
   npm install socket.io-client
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

   The frontend will run on `http://localhost:5173` (Vite default)

## Project Structure

### Backend
```
backend/
├── src/
│   ├── app.js                 # Express app configuration
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js  # Authentication logic
│   │   └── chatController.js # Chat logic
│   ├── middleware/
│   │   ├── authMiddleware.js  # JWT authentication
│   │   └── adminMiddleware.js # Admin role check
│   ├── models/
│   │   ├── User.js            # User model
│   │   ├── Chat.js            # Chat model
│   │   └── Message.js         # Message model
│   ├── routes/
│   │   ├── authRoutes.js     # Auth endpoints
│   │   ├── adminRoutes.js     # Admin endpoints
│   │   ├── chatRoutes.js      # Chat endpoints
│   │   └── userRoutes.js      # User endpoints
│   └── socket/
│       └── socketServer.js    # Socket.IO server setup
└── server.js                  # Server entry point
```

### Frontend
```
frontend/
├── src/
│   ├── api/
│   │   └── axiosClient.js    # Axios configuration
│   ├── components/
│   │   └── ProtectedRoute.jsx # Route protection
│   ├── context/
│   │   └── AuthContext.jsx   # Auth state management
│   ├── pages/
│   │   ├── Login.jsx          # Login page
│   │   ├── Register.jsx       # Registration page
│   │   ├── StudentDashboard.jsx # Student dashboard
│   │   ├── AlumniDashboard.jsx   # Alumni dashboard
│   │   ├── Admin.jsx          # Admin dashboard
│   │   └── Chat.jsx           # Chat interface
│   ├── utils/
│   │   └── socket.js          # Socket.IO client utility
│   └── App.jsx                # Main app component
```

## Features Implemented

### ✅ Authentication & Authorization
- JWT-based authentication
- Role-based access control (student, alumni, admin)
- Protected routes
- Admin-only routes

### ✅ User Management
- User registration (student, alumni)
- Admin approval for alumni
- User profiles

### ✅ Dashboards
- **Student Dashboard**: View approved alumni, initiate chats
- **Alumni Dashboard**: View incoming chats, respond to students
- **Admin Dashboard**: Approve alumni, view statistics

### ✅ Real-time Chat
- Socket.IO integration
- One-to-one messaging
- Real-time message updates
- Chat history

### ✅ UX Features
- Loading states
- Error handling
- Form validation
- Responsive design

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Admin
- `GET /api/admin/users` - Get all users (admin only)
- `PATCH /api/admin/approve/:id` - Approve alumni (admin only)
- `POST /api/admin/create-admin` - Create new admin (admin only)

### Chat
- `POST /api/chats/student/:alumniId` - Create/Get chat (student)
- `GET /api/chats` - Get user's chats
- `GET /api/chats/alumni` - Get alumni's chats
- `GET /api/chats/:chatId` - Get specific chat
- `GET /api/chats/:chatId/messages` - Get chat messages
- `POST /api/chats/:chatId/messages` - Send message (REST fallback)

### Users
- `GET /api/users/:userId` - Get user by ID

## Socket.IO Events

### Client → Server
- `joinChat` - Join a chat room
- `sendMessage` - Send a message
- `typing` - User is typing
- `stopTyping` - User stopped typing

### Server → Client
- `newMessage` - New message received
- `newMessageNotification` - Notification for new message
- `joinedChat` - Successfully joined chat
- `userTyping` - User typing indicator
- `error` - Error occurred

## Creating First Admin

Since admin registration is disabled for security, create the first admin manually:

### Option 1: MongoDB Atlas
1. Connect to your MongoDB Atlas database
2. Insert admin user:
```javascript
db.users.insertOne({
  email: "admin@mits.ac.in",
  password: "$2a$10$...", // Use bcrypt hash generator
  role: "admin",
  isApproved: true
})
```

### Option 2: Use bcrypt to hash password
```javascript
const bcrypt = require('bcryptjs');
const hash = bcrypt.hashSync('your_password', 10);
console.log(hash); // Use this hash in MongoDB
```

## Troubleshooting

### Socket.IO Connection Issues
- Ensure backend Socket.IO server is running
- Check CORS configuration in `server.js`
- Verify JWT token is being sent correctly

### Authentication Issues
- Verify `JWT_SECRET` is set in `.env`
- Check MongoDB connection string
- Ensure user exists in database

### Chat Not Working
- Verify Socket.IO dependencies are installed
- Check browser console for errors
- Ensure user is authenticated

## Development Notes

- Backend runs on port 5000
- Frontend runs on port 5173 (Vite default)
- Socket.IO connects to `http://localhost:5000`
- CORS is configured for local development

## Next Steps

Consider adding:
- File uploads for profile pictures
- Email notifications
- Message read receipts
- Typing indicators (partially implemented)
- Chat search functionality
- User profiles with more details
