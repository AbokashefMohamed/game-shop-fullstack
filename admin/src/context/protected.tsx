import React, { type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../redux/store';


// Props type for the component
interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles: ('admin')[];
}

// Route that only logged in users can open
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({children, allowedRoles}) => {
  // Check in the redux store if the user is logged in
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  // If the user is logged in, show the children
  // If not, send the user to the login page
  if (!isAuthenticated || !user || !allowedRoles.includes('admin')) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;