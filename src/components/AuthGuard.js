import React from 'react';
import { useAuth } from '../firebase/hooks';
import Login from '../pages/Login';
import { Loader, Leaf } from 'lucide-react';

export default function AuthGuard({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'var(--bg-primary)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16
      }}>
        <div style={{
          width: 56,
          height: 56,
          background: 'linear-gradient(135deg, #10b981, #34d399)',
          borderRadius: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Leaf size={28} color="white" />
        </div>
        <Loader size={24} color="var(--accent)" style={{ animation: 'spin 1s linear infinite' }} />
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Connecting to HydroGrow...
        </p>
      </div>
    );
  }

  if (!user) return <Login />;

  return children;
}