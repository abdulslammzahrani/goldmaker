import React, { ReactNode } from 'react';
import { LogOut, Shield } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { AdminDashboard } from '../AdminDashboard';

interface AdminLayoutProps {
  children?: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const { adminLogout, user } = useAuth();

  const handleLogout = () => {
    adminLogout();
    // Redirect to main app
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    window.location.href = url.toString();
  };

  return (
    <div className="min-h-screen bg-zinc-950" dir="rtl">
      {/* Admin Dashboard - Full Screen */}
      <AdminDashboard
        isOpen={true}
        onClose={() => {
          // Prevent closing in admin layout
        }}
      />

      {/* Content */}
      {children}
    </div>
  );
}

