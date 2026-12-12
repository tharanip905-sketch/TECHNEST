import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BRAND_CONFIG } from '../config/siteConfig';

export default function ProtectedAdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div className="technest-logo-frame overflow-hidden rounded-xl border border-cyan-500/25 p-2 shadow-neon">
          <img
            src={BRAND_CONFIG.logoPath}
            alt="TECHNEST Official Logo"
            className="block h-14 w-auto object-contain"
          />
        </div>
        <div className="flex items-center gap-3 text-cyan-300">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="font-mono text-xs uppercase tracking-widest">
            Verifying Admin Session...
          </span>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return children;
}
