import { io } from 'socket.io-client'

/**
 * Socket.IO Client Utility
 * 
 * Manages Socket.IO connection for real-time chat
 * - Connects to backend Socket.IO server
 * - Handles authentication via JWT token
 * - Provides reusable socket instance
 */

let socket = null

export const initializeSocket = (token) => {
  if (socket && socket.connected) {
    return socket
  }

  socket = io('http://localhost:5000', {
    auth: {
      token: token,
    },
    transports: ['websocket', 'polling'],
  })

  socket.on('connect', () => {
    console.log('Connected to chat server')
  })

  socket.on('disconnect', () => {
    console.log('Disconnected from chat server')
  })

  socket.on('error', (error) => {
    console.error('Socket error:', error)
  })

  return socket
}

export const getSocket = () => {
  return socket
}

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

export default {
  initializeSocket,
  getSocket,
  disconnectSocket,
}
