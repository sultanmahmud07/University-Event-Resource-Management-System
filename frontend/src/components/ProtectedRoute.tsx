import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ('admin' | 'student')[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="relative flex flex-col items-center">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
          <span className="mt-4 text-slate-400 font-medium">Restoring session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    // Redirect to login but save the path they tried to visit
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to their default dashboard
    const defaultDashboard = user.role === 'admin' ? '/dashboard/admin' : '/dashboard/student';
    return <Navigate to={defaultDashboard} replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
