import React, { useState } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { Lock, AlertTriangle, Loader2, Leaf, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { SHOP_INFO } from '../../lib/shopInfo';

export default function AdminLogin() {
  const { user, isOwner, loading, authError, login, logout, isFirebaseConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fdfaf5] flex items-center justify-center px-5">
        <Loader2 className="w-8 h-8 animate-spin text-[#c89a2e]" />
      </div>
    );
  }

  if (user && isOwner) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!email.trim() || !password) {
      setFormError('Please enter your owner email and password.');
      return;
    }
    setSubmitting(true);
    try {
      await login(email, password);
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setFormError('Incorrect email or password.');
      } else if (code === 'auth/too-many-requests') {
        setFormError('Too many attempts. Please wait a minute and try again.');
      } else {
        setFormError(err?.message || 'Sign-in failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#24140e] text-[#f6f1e7] flex flex-col items-center justify-center px-4 py-12 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[44rem] h-[24rem] rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, #c89a2e 0%, transparent 70%)' }}
      />

      <div className="relative w-full max-w-md space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#d9cbb8] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Storefront
        </Link>

        <div className="bg-[#fdfaf5] text-[#24140e] rounded-[1.5rem] p-7 sm:p-9 shadow-2xl space-y-6">
          <div className="flex items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-[#24140e] text-[#deb957] inline-flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Owner Login</h1>
              <p className="text-xs font-semibold text-[#786b5e] flex items-center gap-1">
                <Leaf className="w-3 h-3 text-[#4d7c3f]" /> {SHOP_INFO.name}
              </p>
            </div>
          </div>

          {!isFirebaseConfigured ? (
            <div className="rounded-xl bg-[#deb957]/20 border border-[#c89a2e]/40 p-4 text-sm text-[#3b2217] space-y-2">
              <p className="font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#a67b1b] shrink-0" />
                Firebase Setup Pending
              </p>
              <p className="text-xs leading-relaxed">
                For security, no passwords are stored in the code. Complete Firebase setup by creating your Web App config in <code className="px-1 py-0.5 rounded bg-white">.env</code>, enabling Email/Password Auth, and adding your Auth UID to the <code className="px-1 py-0.5 rounded bg-white">admin</code> Firestore collection.
              </p>
            </div>
          ) : user && !isOwner ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-800 space-y-2">
                <p className="font-bold">Not authorized as owner</p>
                <p className="text-xs leading-relaxed">{authError}</p>
                <p className="text-xs font-mono bg-white p-2 rounded border border-red-100 break-all">
                  UID: {user.uid}
                </p>
                <p className="text-[11px] text-red-700">
                  Add a document with this exact UID inside your Firestore <strong>admin</strong> collection to grant owner access.
                </p>
              </div>
              <button type="button" onClick={logout} className="vaagai-btn vaagai-btn-outline w-full">
                Sign out
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-bold uppercase tracking-[0.14em] text-[#573322] mb-1.5">
                  Owner Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@example.com"
                  className="w-full px-4 py-3 rounded-xl bg-[#f6f1e7] border border-[#24140e]/12 text-sm font-medium focus:outline-none focus:bg-white focus:border-[#c89a2e]"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-bold uppercase tracking-[0.14em] text-[#573322] mb-1.5">
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your Firebase password"
                  className="w-full px-4 py-3 rounded-xl bg-[#f6f1e7] border border-[#24140e]/12 text-sm font-medium focus:outline-none focus:bg-white focus:border-[#c89a2e]"
                />
              </div>

              {(formError || authError) && (
                <p className="text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                  {formError || authError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="vaagai-btn vaagai-btn-brown w-full py-3.5"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  'Sign In to Dashboard'
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
