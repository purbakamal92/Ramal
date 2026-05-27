import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Wraps dashboard routes.
 * - If Supabase is not configured: allow access (demo/offline mode).
 * - If Supabase is configured but user is not authenticated: redirect to /login.
 * - While auth state is loading: render nothing (avoids flash redirect).
 */
export default function ProtectedRoute({ children }) {
  const { user, loading, hasSupabase } = useAuth()
  const location = useLocation()

  if (loading) return null

  // No Supabase → demo mode, always allow
  if (!hasSupabase) return children

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}
