import React from 'react';
import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, requiredRole = null }) {
  const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true';
  const currentRole = localStorage.getItem('currentRole');

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && currentRole !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}