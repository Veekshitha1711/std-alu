import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * ProtectedRoute Component
 * 
 * Protects routes based on authentication and role requirements
 * 
 * @param {ReactNode} children - Component to render if access granted
 * @param {boolean} requireAdmin - If true, only admins can access
 * @param {string} allowedRoles - Array of roles allowed (e.g., ['student', 'alumni'])
 * @param {string} redirectTo - Custom redirect path (defaults to /login or role-based dashboard)
 */
export const ProtectedRoute = ({ 
  children, 
  requireAdmin = false, 
  allowedRoles = null,
  redirectTo = null 
}) => {
  const { isAuthenticated, isAdmin, user, loading } = useAuth()

  if (loading) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <p className="auth-message">Loading...</p>
        </div>
      </div>
    )
  }

  // Not authenticated - redirect to login
  if (!isAuthenticated) {
    return <Navigate to={redirectTo || "/login"} replace />
  }

  // Admin-only route
  if (requireAdmin && !isAdmin) {
    // Redirect to user's role-based dashboard
    const roleDashboard = user?.role === 'student' ? '/student' : user?.role === 'alumni' ? '/alumni' : '/login'
    return <Navigate to={redirectTo || roleDashboard} replace />
  }

  // Pending users must complete profile unless explicitly allowed
  if (user?.role === 'pending' && !(allowedRoles || []).includes('pending')) {
    return <Navigate to="/profile/edit" replace />
  }

  // Role-based access control
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    const roleDashboard =
      user?.role === 'student'
        ? '/student'
        : user?.role === 'alumni'
        ? '/alumni'
        : user?.role === 'admin'
        ? '/admin'
        : '/login'
    return <Navigate to={redirectTo || roleDashboard} replace />
  }

  return children
}
