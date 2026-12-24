import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader } from './Feedback';

function ProtectedRoute({ allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="flex-1 bg-ink"><Loader tone="dark" /></div>;
  }

  if (!user) {
    // Remember where they were headed so login can send them back there
    return <Navigate to="/auth" replace state={{ from: location.pathname, mode: 'login' }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'artisan' ? '/artisan/dashboard' : '/marketplace'} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
