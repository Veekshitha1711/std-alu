import { BrowserRouter, Navigate, Route, Routes, Link } from 'react-router-dom'
import './App.css'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import AdminDashboard from './pages/Admin'
import StudentDashboard from './pages/StudentDashboard'
import AlumniDashboard from './pages/AlumniDashboard'
import EditProfile from './pages/EditProfile'
import Chat from './pages/Chat'

function AppContent() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth()

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <Link to="/" className="app-logo" style={{ textDecoration: 'none', color: 'inherit' }}>
            STD ALU
          </Link>
          <nav className="app-nav">
            {isAuthenticated ? (
              <>
                {user?.role === 'student' && (
                  <Link to="/student" className="app-link">
                    Dashboard
                  </Link>
                )}
                {user?.role === 'alumni' && (
                  <Link to="/alumni" className="app-link">
                    Dashboard
                  </Link>
                )}
                {isAdmin && (
                  <Link to="/admin" className="app-link app-link-primary">
                    Admin
                  </Link>
                )}
                <button
                  onClick={logout}
                  className="app-link"
                  style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: 'inherit',
                    fontFamily: 'inherit',
                  }}
                >
                  Logout ({user?.email})
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="app-link">
                  Login
                </Link>
                <Link to="/register" className="app-link app-link-primary">
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className="app-main">
        <Routes>
          <Route
            path="/"
            element={
              isAuthenticated
                ? user?.role === 'pending'
                  ? <Navigate to="/profile/edit" replace />
                  : (
                    <Navigate
                      to={
                        user?.role === 'admin'
                          ? '/admin'
                          : user?.role === 'alumni'
                          ? '/alumni'
                          : '/student'
                      }
                      replace
                    />
                  )
                : <Navigate to="/login" replace />
            }
          />
          <Route
            path="/login"
            element={
              isAuthenticated
                ? user?.role === 'pending'
                  ? <Navigate to="/profile/edit" replace />
                  : (
                    <Navigate
                      to={
                        user?.role === 'admin'
                          ? '/admin'
                          : user?.role === 'alumni'
                          ? '/alumni'
                          : '/student'
                      }
                      replace
                    />
                  )
                : <Login />
            }
          />
          <Route
            path="/register"
            element={
              isAuthenticated
                ? user?.role === 'pending'
                  ? <Navigate to="/profile/edit" replace />
                  : (
                    <Navigate
                      to={
                        user?.role === 'admin'
                          ? '/admin'
                          : user?.role === 'alumni'
                          ? '/alumni'
                          : '/student'
                      }
                      replace
                    />
                  )
                : <Register />
            }
          />
          <Route
            path="/profile/edit"
            element={
              <ProtectedRoute allowedRoles={['pending', 'student', 'alumni']}>
                <EditProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/alumni"
            element={
              <ProtectedRoute allowedRoles={['alumni']}>
                <AlumniDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requireAdmin={true}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chat/:userId"
            element={
              <ProtectedRoute allowedRoles={['student', 'alumni']}>
                <Chat />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
