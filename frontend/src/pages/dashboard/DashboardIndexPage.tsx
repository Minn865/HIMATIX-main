import { Navigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthProvider';

export function DashboardIndexPage() {
  const { status, dashboardPath } = useAuth();

  if (status === 'loading') {
    return null;
  }

  return <Navigate to={status === 'guest' ? '/masuk' : dashboardPath} replace />;
}
