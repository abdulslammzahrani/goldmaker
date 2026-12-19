import { ReactNode } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { AdminLogin } from './AdminLogin';

interface AdminRouteProps {
  children: ReactNode;
}

/**
 * Component لحماية مسارات Admin
 * يتحقق من تسجيل دخول Admin، وإلا يعرض صفحة تسجيل الدخول
 */
export function AdminRoute({ children }: AdminRouteProps) {
  const { isAdmin } = useAuth();

  // If not admin, show login page
  if (!isAdmin) {
    return <AdminLogin />;
  }

  // If admin, show protected content
  return <>{children}</>;
}

