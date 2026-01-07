import { useAuth } from '../context/AuthContext'

function Dashboard() {
  const { user, logout } = useAuth()

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Dashboard</h1>
        <p className="auth-subtitle">Welcome, {user?.email}!</p>
        <p className="auth-message">Role: {user?.role}</p>
        {user?.role === 'alumni' && (
          <p className="auth-message">
            Status: {user?.isApproved ? 'Approved' : 'Pending Approval'}
          </p>
        )}
        <button className="auth-button" onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  )
}

export default Dashboard
