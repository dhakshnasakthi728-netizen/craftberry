import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Loader } from '../ui/Feedback';

export function CustomerRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loader label="Checking your account…" />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return <>{children}</>;
}

export function OwnerRoute({ children }: { children: ReactNode }) {
  const { isOwner, loading, user } = useAuth();
  if (loading) return <Loader label="Checking owner access…" />;
  if (!user) return <Navigate to="/owner/login" replace />;
  if (!isOwner) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="paper-card p-10">
          <h1 className="font-display text-3xl font-semibold text-cocoa-800">Owner access only</h1>
          <p className="mt-3 text-sm text-cocoa-600">
            This dashboard is protected. Please sign in with the Craftberry owner account.
          </p>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
