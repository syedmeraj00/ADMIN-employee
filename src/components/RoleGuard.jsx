import React from 'react';
import { useAuth } from '../hooks/useAuth';

export default function RoleGuard({ children, permission, fallback = null }) {
  const { checkPermission } = useAuth();
  
  if (!checkPermission(permission)) {
    return fallback;
  }
  
  return children;
}

export function RoleBasedComponent({ roles, children, fallback = null }) {
  const { role } = useAuth();
  
  if (!roles.includes(role)) {
    return fallback;
  }
  
  return children;
}