import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, isOwner, loading, isFirebaseConfigured } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[70svh] flex items-center justify-center px-6">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-[#c89a2e] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-[#6b5d50]">Checking owner session…</p>
        </div>
      </div>
    );
  }

  if (!isFirebaseConfigured || !user || !isOwner) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
