import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { useEffect } from 'react';

export function ProtectedRoute() {
  const { isAuthenticated, initialize } = useAuthStore();
  const token = localStorage.getItem('token');

  useEffect(() => {
    initialize();
  }, [initialize]);

  // Check if user is authenticated
  if (!token && !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

