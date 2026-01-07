import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiClient } from '../api/axiosClient'

/**
 * AdminDashboard Component
 * 
 * Admin panel for managing:
 * - View all users (students, alumni, admins)
 * - Approve alumni accounts
 * - View user statistics
 */
function AdminDashboard() {
  const { user, logout } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  const fetchUsers = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await apiClient.get('/api/admin/users')
      setUsers(res.data || [])
    } catch (err) {
      const message =
        err.response?.data?.message || err.response?.data?.error || 'Failed to load users.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleApprove = async (id) => {
    setError('')
    setActionMessage('')
    try {
      const res = await apiClient.patch(`/api/admin/approve/${id}`)
      setActionMessage(res.data?.message || 'Alumni approved successfully.')
      // Refresh list to reflect the updated approval status
      await fetchUsers()
    } catch (err) {
      const message =
        err.response?.data?.message || err.response?.data?.error || 'Failed to approve alumni.'
      setError(message)
    }
  }

  const alumni = users.filter((u) => u.role === 'alumni')

  const stats = {
    total: users.length,
    students: users.filter((u) => u.role === 'student').length,
    alumni: users.filter((u) => u.role === 'alumni').length,
    approvedAlumni: users.filter((u) => u.role === 'alumni' && u.isApproved).length,
    pendingAlumni: users.filter((u) => u.role === 'alumni' && !u.isApproved).length,
    admins: users.filter((u) => u.role === 'admin').length,
  }

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 1000 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h1 className="auth-title">Admin Dashboard</h1>
            <p className="auth-subtitle">Welcome, {user?.email}</p>
          </div>
          <button className="auth-button" onClick={logout} style={{ marginTop: 0 }}>
            Logout
          </button>
        </div>

        {/* Statistics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ padding: '1rem', background: '#f5f5f5', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.total}</div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>Total Users</div>
          </div>
          <div style={{ padding: '1rem', background: '#e3f2fd', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.students}</div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>Students</div>
          </div>
          <div style={{ padding: '1rem', background: '#fff3e0', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.alumni}</div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>Alumni</div>
          </div>
          <div style={{ padding: '1rem', background: '#e8f5e9', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.approvedAlumni}</div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>Approved</div>
          </div>
          <div style={{ padding: '1rem', background: '#ffebee', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.pendingAlumni}</div>
            <div style={{ fontSize: '0.9rem', color: '#666' }}>Pending</div>
          </div>
        </div>

        <h2 style={{ marginBottom: '1rem', fontSize: '1.2rem' }}>Approve Alumni</h2>

        {loading && <p className="auth-message">Loading users...</p>}
        {error && <p className="auth-message auth-error">{error}</p>}
        {actionMessage && <p className="auth-message auth-success">{actionMessage}</p>}

        {!loading && alumni.length === 0 && (
          <p className="auth-message">No alumni found yet.</p>
        )}

        {!loading && alumni.length > 0 && (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Area of Mastery</th>
                <th>Approved</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {alumni.map((alum) => (
                <tr key={alum._id}>
                  <td>{alum.email}</td>
                  <td>
                    {alum.expertise && alum.expertise.length > 0 ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem' }}>
                        {alum.expertise.map((exp, idx) => (
                          <span
                            key={idx}
                            style={{
                              background: '#e3f2fd',
                              padding: '0.25rem 0.5rem',
                              borderRadius: '4px',
                              fontSize: '0.85rem',
                            }}
                          >
                            {exp}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span style={{ opacity: 0.6 }}>Not specified</span>
                    )}
                  </td>
                  <td>{alum.isApproved ? 'Yes' : 'No'}</td>
                  <td>
                    {!alum.isApproved ? (
                      <button
                        className="auth-button"
                        type="button"
                        onClick={() => handleApprove(alum._id)}
                      >
                        Approve
                      </button>
                    ) : (
                      <span style={{ opacity: 0.7 }}>Already approved</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard

