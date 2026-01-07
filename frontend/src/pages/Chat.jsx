import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiClient } from '../api/axiosClient'
import { initializeSocket, getSocket, disconnectSocket } from '../utils/socket'

/**
 * Chat Component
 * 
 * One-to-one chat interface between student and alumni
 * Supports real-time messaging via Socket.IO (when backend is ready)
 */
function Chat() {
  const { userId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [otherUserEmail, setOtherUserEmail] = useState('')
  const [chatId, setChatId] = useState(null)
  const messagesEndRef = useRef(null)
  const socketRef = useRef(null)

  // Get other user's email from navigation state or fetch it
  useEffect(() => {
    if (location.state?.alumniEmail) {
      setOtherUserEmail(location.state.alumniEmail)
    } else if (location.state?.studentEmail) {
      setOtherUserEmail(location.state.studentEmail)
    } else {
      // Fetch user info if not provided
      fetchOtherUserInfo()
    }
    
    // Set chatId from location state if available
    if (location.state?.chatId) {
      setChatId(location.state.chatId)
    }
  }, [userId, location.state])

  useEffect(() => {
    initializeChatAndSocket()

    return () => {
      // Cleanup socket connection
      if (socketRef.current) {
        socketRef.current.off('newMessage')
        socketRef.current.off('error')
        socketRef.current.off('joinedChat')
      }
    }
  }, [userId])

  const initializeChatAndSocket = async () => {
    try {
      // Get or create chat
      let currentChatId = chatId
      
      if (user?.role === 'student') {
        // Student initiates chat with alumni
        const res = await apiClient.post(`/api/chats/student/${userId}`)
        currentChatId = res.data._id
        setChatId(currentChatId)
      } else {
        // Alumni - find existing chat
        const chatsRes = await apiClient.get('/api/chats/alumni')
        const existingChat = chatsRes.data.find(
          (chat) => chat.studentId._id === userId || chat.studentId === userId
        )
        if (existingChat) {
          currentChatId = existingChat._id
          setChatId(currentChatId)
        }
      }

      // Fetch messages
      if (currentChatId) {
        await fetchMessages(currentChatId)
        
        // Initialize Socket.IO
        const token = localStorage.getItem('token')
        if (token) {
          socketRef.current = initializeSocket(token)
          
          // Join chat room
          socketRef.current.emit('joinChat', currentChatId)
          
          // Listen for new messages
          socketRef.current.on('newMessage', (message) => {
            setMessages((prev) => {
              // Avoid duplicates
              if (prev.some((m) => m._id === message._id)) {
                return prev
              }
              return [...prev, message]
            })
          })

          socketRef.current.on('joinedChat', ({ chatId }) => {
            console.log('Joined chat:', chatId)
          })

          socketRef.current.on('error', (error) => {
            setError(error.message || 'Socket error occurred')
          })
        }
      } else {
        // Chat doesn't exist yet, fetch messages will handle it
        await fetchMessages()
      }
    } catch (err) {
      console.error('Error initializing chat:', err)
      // Still try to fetch messages
      await fetchMessages()
    }
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const fetchOtherUserInfo = async () => {
    try {
      const res = await apiClient.get(`/api/users/${userId}`)
      setOtherUserEmail(res.data.email)
    } catch (err) {
      console.error('Failed to fetch user info:', err)
    }
  }

  const fetchMessages = async (currentChatId = null) => {
    setLoading(true)
    setError('')
    const chatIdToUse = currentChatId || chatId
    
    if (!chatIdToUse) {
      setLoading(false)
      setMessages([])
      return
    }

    try {
      const res = await apiClient.get(`/api/chats/${chatIdToUse}/messages`)
      setMessages(res.data || [])
    } catch (err) {
      if (err.response?.status === 404) {
        // Chat doesn't exist yet, start with empty messages
        setMessages([])
      } else {
        const message =
          err.response?.data?.message || err.response?.data?.error || 'Failed to load messages.'
        setError(message)
      }
    } finally {
      setLoading(false)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim() || sending || !chatId) return

    setSending(true)
    setError('')

    const messageText = newMessage.trim()
    setNewMessage('')

    // Optimistic update
    const tempMessage = {
      _id: `temp-${Date.now()}`,
      text: messageText,
      senderId: user._id,
      receiverId: userId,
      createdAt: new Date().toISOString(),
      isOptimistic: true,
    }
    setMessages((prev) => [...prev, tempMessage])

    try {
      // Send via Socket.IO if available, otherwise fallback to REST
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit('sendMessage', {
          chatId: chatId,
          text: messageText,
        })
        // Remove optimistic message after a short delay (Socket.IO will send real one)
        setTimeout(() => {
          setMessages((prev) => prev.filter((msg) => !msg.isOptimistic))
        }, 100)
      } else {
        // Fallback to REST API
        const res = await apiClient.post(`/api/chats/${chatId}/messages`, {
          chatId: chatId,
          text: messageText,
        })
        
        // Replace optimistic message with real one
        setMessages((prev) =>
          prev.map((msg) => (msg.isOptimistic ? res.data : msg))
        )
      }
    } catch (err) {
      // Remove optimistic message on error
      setMessages((prev) => prev.filter((msg) => !msg.isOptimistic))
      const message =
        err.response?.data?.message || err.response?.data?.error || 'Failed to send message.'
      setError(message)
    } finally {
      setSending(false)
    }
  }


  const isMyMessage = (message) => {
    return message.senderId === user._id || message.sender === user._id
  }

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 800, height: '80vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #eee', paddingBottom: '1rem' }}>
          <div>
            <h1 className="auth-title" style={{ marginBottom: 0 }}>Chat</h1>
            <p className="auth-subtitle" style={{ marginBottom: 0 }}>
              {otherUserEmail || 'Loading...'}
            </p>
          </div>
          <button
            className="auth-button"
            onClick={() => navigate(user?.role === 'student' ? '/student' : '/alumni')}
            style={{ marginTop: 0 }}
          >
            Back
          </button>
        </div>

        {error && <p className="auth-message auth-error">{error}</p>}

        {/* Messages Area */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '1rem',
            background: '#f9f9f9',
            borderRadius: '8px',
            marginBottom: '1rem',
            minHeight: '300px',
          }}
        >
          {loading ? (
            <p className="auth-message">Loading messages...</p>
          ) : messages.length === 0 ? (
            <p className="auth-message" style={{ textAlign: 'center', color: '#999' }}>
              No messages yet. Start the conversation!
            </p>
          ) : (
            messages.map((message) => (
              <div
                key={message._id}
                style={{
                  display: 'flex',
                  justifyContent: isMyMessage(message) ? 'flex-end' : 'flex-start',
                  marginBottom: '1rem',
                }}
              >
                <div
                  style={{
                    maxWidth: '70%',
                    padding: '0.75rem 1rem',
                    borderRadius: '12px',
                    background: isMyMessage(message) ? '#007bff' : '#fff',
                    color: isMyMessage(message) ? '#fff' : '#333',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                  }}
                >
                  <div style={{ marginBottom: '0.25rem' }}>{message.text}</div>
                  <div
                    style={{
                      fontSize: '0.75rem',
                      opacity: 0.7,
                      textAlign: 'right',
                    }}
                  >
                    {new Date(message.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="auth-input"
            style={{ flex: 1, marginBottom: 0 }}
            disabled={sending}
          />
          <button
            type="submit"
            className="auth-button"
            disabled={!newMessage.trim() || sending}
            style={{ marginTop: 0 }}
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Chat
