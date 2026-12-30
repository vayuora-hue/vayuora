import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

/**
 * Checks GET /api/auth/session on the edge server.
 * Never bypasses auth or stores tokens/passwords in client code.
 */
export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const [status, setStatus] = useState({ loading: true, authenticated: false, user: null });

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session', { credentials: 'include', headers: { Accept: 'application/json' } })
      .then(async (res) => {
        if (!res.ok) throw new Error('Session endpoint unavailable');
        const contentType = res.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          throw new Error('Non-JSON response from /api/auth/session');
        }
        return res.json();
      })
      .then((json) => {
        if (!active) return;
        setStatus({
          loading: false,
          authenticated: Boolean(json?.authenticated && json?.user),
          user: json?.user || null,
        });
      })
      .catch(() => {
        if (!active) return;
        setStatus({ loading: false, authenticated: false, user: null });
      });

    return () => {
      active = false;
    };
  }, [location.pathname]);

  if (status.loading) {
    return (
      <div className="min-h-screen bg-brand-surface flex flex-col items-center justify-center p-6">
        <div className="bg-white border border-brand-border rounded-2xl shadow-card px-8 py-7 text-center max-w-sm w-full space-y-3">
          <div className="w-11 h-11 rounded-xl bg-brand-primary-light text-brand-primary flex items-center justify-center mx-auto animate-pulse">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="text-base font-extrabold text-brand-charcoal">
            Verifying Editor Session...
          </p>
          <p className="text-xs text-gray-500">
            Checking allowlisted GitHub access via <code>/api/auth/session</code>
          </p>
        </div>
      </div>
    );
  }

  if (!status.authenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return typeof children === 'function' ? children(status.user) : children;
}
