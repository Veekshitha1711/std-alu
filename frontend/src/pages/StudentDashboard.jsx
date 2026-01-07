import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { apiClient } from '../api/axiosClient'
import { useNavigate } from 'react-router-dom'

/**
 * StudentDashboard Component
 * 
 * Main dashboard for students:
 * - View approved alumni list
 * - Initiate chat with alumni
 * - Navigate to chat interface
 */
const expertiseOptions = [
  'Web Development',
  'AI',
  'Data Science',
  'Cyber Security',
  'Mobile Development',
  'Cloud Computing',
  'DevOps',
  'Machine Learning',
  'Blockchain',
  'UI/UX Design',
  'Software Engineering',
  'Database Management',
]

function StudentDashboard() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [alumni, setAlumni] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [expertiseFilter, setExpertiseFilter] = useState(expertiseOptions[0])

  useEffect(() => {
    fetchApprovedAlumni()
  }, [expertiseFilter])

  const fetchApprovedAlumni = async () => {
    if (!expertiseFilter) {
      setAlumni([])
      return
    }
    
    setLoading(true)
    setError('')
    try {
      // Always require expertise filter for students
      const url = `/api/alumni?expertise=${encodeURIComponent(expertiseFilter)}`
      
      const res = await apiClient.get(url)
      setAlumni(res.data || [])
    } catch (err) {
      const message =
        err.response?.data?.message || err.response?.data?.error || 'Failed to load alumni.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const handleStartChat = (alumniId, alumniEmail) => {
    // Navigate to chat page with alumni
    navigate(`/chat/${alumniId}`, { state: { alumniEmail } })
  }

  const filteredAlumni = alumni.filter((alum) =>
    alum.email?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 1100 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h1 className="auth-title">Student Dashboard</h1>
            <p className="auth-subtitle">Welcome, {user?.name || user?.email}</p>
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

        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '1.25rem' }}>
          <div style={{ background: '#f6f7f9', borderRadius: 12, padding: '1rem', border: '1px solid #e1e6eb' }}>
            <h3 style={{ margin: 0, marginBottom: '0.25rem' }}>{user?.name || 'Your profile'}</h3>
            <p style={{ margin: 0, color: '#607d8b', fontSize: '0.9rem' }}>{user?.department || 'Add department'}</p>
            <p style={{ marginTop: '0.5rem', color: '#455a64', fontSize: '0.9rem' }}>{user?.bio || 'Tell others about you.'}</p>
            <div style={{ marginTop: '0.75rem' }}>
              <strong style={{ fontSize: '0.9rem' }}>Interests</strong>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginTop: '0.35rem' }}>
                {user?.areaOfInterest?.length
                  ? user.areaOfInterest.map((i) => (
                      <span key={i} style={{ background: '#e3f2fd', color: '#1976d2', padding: '0.25rem 0.6rem', borderRadius: '999px', fontSize: '0.8rem' }}>
                        {i}
                      </span>
                    ))
                  : <span style={{ opacity: 0.6, fontSize: '0.85rem' }}>Add interests in profile</span>}
              </div>
            </div>
          </div>

          <div>
            {error && <p className="auth-message auth-error">{error}</p>}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <input
                type="text"
                placeholder="Search alumni by email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="auth-input"
                style={{ width: '100%', marginBottom: 0 }}
              />
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '500' }}>
                  Search by Area of Interest *
                </label>
                <select
                  value={expertiseFilter}
                  onChange={(e) => setExpertiseFilter(e.target.value)}
                  className="auth-input"
                  style={{ width: '100%', marginBottom: 0 }}
                  required
                >
                  {expertiseOptions.map((exp) => (
                    <option key={exp} value={exp}>
                      {exp}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <p className="auth-message">Loading alumni...</p>
            ) : filteredAlumni.length === 0 ? (
              <p className="auth-message">
                {searchTerm ? 'No alumni found matching your search in this area of interest.' : 'No alumni found in this area of interest. Please try another area.'}
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Area of Mastery</th>
                      <th>Name</th>
                      <th>Department</th>
                      <th>Graduation Year</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAlumni.map((alum) => (
                      <tr key={alum._id}>
                        <td>{alum.email}</td>
                        <td>
                          {alum.expertise && alum.expertise.length > 0 ? (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', maxWidth: '200px' }}>
                              {alum.expertise.map((exp, idx) => (
                                <span
                                  key={idx}
                                  style={{
                                    background: '#e3f2fd',
                                    color: '#1976d2',
                                    padding: '0.25rem 0.5rem',
                                    borderRadius: '4px',
                                    fontSize: '0.8rem',
                                    fontWeight: '500',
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
                        <td>{alum.name || 'N/A'}</td>
                        <td>{alum.department || 'N/A'}</td>
                        <td>{alum.graduationYear || 'N/A'}</td>
                        <td>
                          <button
                            className="auth-button"
                            type="button"
                            onClick={() => handleStartChat(alum._id, alum.email)}
                            style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                          >
                            Start Chat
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

export default StudentDashboard
