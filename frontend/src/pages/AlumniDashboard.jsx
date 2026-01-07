import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiClient } from '../api/axiosClient'
import { useNavigate } from 'react-router-dom'

/**
 * AlumniDashboard Component
 * 
 * Main dashboard for alumni:
 * - View incoming chat requests from students
 * - See chat history
 * - Navigate to chat interface
 */
function AlumniDashboard() {
  const { user, logout, refreshUser } = useAuth()
  const navigate = useNavigate()
  const [chats, setChats] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Refresh user data on mount to get latest approval status
  useEffect(() => {
    refreshUser()
  }, [])

  useEffect(() => {
    if (user?.isApproved) {
      fetchChats()
    }
  }, [user])

  const fetchChats = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiClient.get('/api/chats/alumni')
      setChats(res.data || [])
    } catch (err) {
      if (err.response?.status === 404) {
        setChats([])
      } else {
        const message =
          err.response?.data?.message || err.response?.data?.error || 'Failed to load chats.'
        setError(message)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleOpenChat = (chat) => {
    const studentId = chat.studentId?._id || chat.studentId
    const studentEmail = chat.studentId?.email || 'Unknown'
    navigate(`/chat/${studentId}`, { state: { studentEmail, isAlumni: true, chatId: chat._id } })
  }

  if (!user?.isApproved) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1 className="auth-title">Alumni Dashboard</h1>
          <p className="auth-subtitle">Welcome, {user?.email}</p>
          <p className="auth-message auth-error">
            Your account is pending approval. Please wait for admin approval to access features.
          </p>
          <button className="auth-button" onClick={() => navigate('/profile/edit')}>
            Edit Profile
          </button>
          <button className="auth-button" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 1100 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h1 className="auth-title">Alumni Dashboard</h1>
            <p className="auth-subtitle">Welcome, {user?.email}</p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="auth-button" type="button" onClick={() => navigate('/profile/edit')} style={{ marginTop: 0 }}>
              Edit Profile
            </button>
            <button className="auth-button" onClick={logout} style={{ marginTop: 0 }}>
              Logout
            </button>
          </div>
        </div>

        {error && <p className="auth-message auth-error">{error}</p>}

        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1.25rem' }}>
          <div style={{ background: '#f6f7f9', borderRadius: 12, padding: '1rem', border: '1px solid #e1e6eb' }}>
            <h3 style={{ margin: 0, marginBottom: '0.25rem' }}>{user?.name || 'Your profile'}</h3>
            <p style={{ margin: 0, color: '#607d8b', fontSize: '0.9rem' }}>{user?.currentCompany || 'Add company'}</p>
            <p style={{ marginTop: '0.5rem', color: '#455a64', fontSize: '0.9rem' }}>{user?.bio || 'Share your experience with students.'}</p>
            <div style={{ marginTop: '0.75rem' }}>
              <strong style={{ fontSize: '0.9rem' }}>Expertise</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.35rem' }}>
                {user?.expertise?.length
                  ? user.expertise.map((i) => (
                      <span key={i} style={{ background: '#e3f2fd', color: '#1976d2', padding: '0.25rem 0.6rem', borderRadius: '999px', fontSize: '0.8rem' }}>
                        {i}
                      </span>
                    ))
                  : <span style={{ opacity: 0.6, fontSize: '0.85rem' }}>Add expertise in profile</span>}
              </div>
            </div>
          </div>

          <div>
            <h2 style={{ marginBottom: '1rem', fontSize: '1.2rem' }}>Incoming Chats</h2>

            {loading ? (
              <p className="auth-message">Loading chats...</p>
            ) : chats.length === 0 ? (
              <p className="auth-message">No incoming chats yet. Students can start chatting with you!</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Student Email</th>
                      <th>Last Message</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chats.map((chat) => (
                      <tr key={chat._id}>
                        <td>{chat.studentId?.email || 'Unknown'}</td>
                        <td>{chat.lastMessage || 'No messages yet'}</td>
                        <td>
                          {chat.lastMessageAt
                            ? new Date(chat.lastMessageAt).toLocaleDateString()
                            : chat.updatedAt
                            ? new Date(chat.updatedAt).toLocaleDateString()
                            : 'N/A'}
                        </td>
                        <td>
                          <button
                            className="auth-button"
                            type="button"
                            onClick={() => handleOpenChat(chat)}
                            style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                          >
                            Open Chat
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AlumniDashboard
