import { useState, useEffect } from 'react';
import { hasPermission, canAccessRoute } from '../utils/rolePermissions';

export function useAuth() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('currentUser')) || null;
    } catch {
      return null;
    }
  });

  const [role, setRole] = useState(() => {
    return localStorage.getItem('currentRole') || 'employee';
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('isAuthenticated') === 'true';
  });

  useEffect(() => {
    function handleStorageChange(e) {
      if (e.key === 'currentUser') {
        try {
          setUser(JSON.parse(e.newValue) || null);
        } catch {
          setUser(null);
        }
      }
      if (e.key === 'currentRole') {
        setRole(e.newValue || 'employee');
      }
      if (e.key === 'isAuthenticated') {
        setIsAuthenticated(e.newValue === 'true');
      }
    }

    function handleRoleUpdate(e) {
      setRole(e.detail);
    }

    function handleLogout() {
      setUser(null);
      setRole('employee');
      setIsAuthenticated(false);
    }

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('role-updated', handleRoleUpdate);
    window.addEventListener('logout', handleLogout);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('role-updated', handleRoleUpdate);
      window.removeEventListener('logout', handleLogout);
    };
  }, []);

  const checkPermission = (permission) => hasPermission(role, permission);
  const checkRouteAccess = (route) => canAccessRoute(role, route);

  return {
    user,
    role,
    isAuthenticated,
    checkPermission,
    checkRouteAccess
  };
}