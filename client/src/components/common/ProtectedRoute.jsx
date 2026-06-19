import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * A wrapper component to protect frontend routes.
 * Checks for token and validates role eligibility.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  const userJson = localStorage.getItem('user');
  let user = null;

  if (userJson) {
    try {
      user = JSON.parse(userJson);
    } catch (e) {
      user = null;
    }
  }

  // 1. If not authenticated, redirect to login page
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // 2. If role authorization is configured and user role does not match, redirect to their home dashboard
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'ADMIN') {
      return <Navigate to="/admin" replace />
    }
    if (user.role === 'OFFICER') {
      return <Navigate to="/officer" replace />
    }
    if (user.role === 'DEPARTMENT_HEAD') {
      return <Navigate to="/department-head" replace />
    }
    return <Navigate to="/dashboard" replace />
  }

  // 3. User is authenticated and authorized, render requested component
  return children;
};

export default ProtectedRoute;
