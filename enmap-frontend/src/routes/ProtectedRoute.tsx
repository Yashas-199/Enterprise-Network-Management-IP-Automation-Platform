import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../lib/auth';

export function ProtectedRoute() {
  const { auth, loading } = useAuth();

  if (loading) {
    return <div className="boot-screen">Restoring session...</div>;
  }

  if (!auth) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}