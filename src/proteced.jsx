import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
  // Check if user is logged in (e.g., check localStorage or a global state)
  const isAuthenticated = localStorage.getItem('isAdminAuthenticated') === 'true';

  if (!isAuthenticated) {
    // If not logged in, send them back to the login page
    return <Navigate to="/EditorAccess" replace />;
  }

  // If logged in, show the AdminPanel (the children)
  return children;
};

export default ProtectedRoute;