import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

function ProtectedRoute({ requiredRole }) {
  const { token, role } = useAuth()
  const location = useLocation()

  if (!token) {
    return <Navigate to="/" replace state={{ from: location }} />
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-parcels" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
