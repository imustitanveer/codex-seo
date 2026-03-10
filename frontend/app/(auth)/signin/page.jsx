'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { authApi } from '@/services/auth-api';
import { useAuth } from '@/providers/auth-provider';

export default function SigninPage() {
  const router = useRouter();
  const { saveAuth } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [banner, setBanner] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('logout') === 'success') {
      setBanner('Signed out successfully. See you soon.');
    }
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authApi.signin(form);
      const token = res?.data?.token;
      const user = res?.data?.user;
      if (!token) throw new Error('No token returned');
      saveAuth(token, user);
      router.push('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell grid min-h-[calc(100vh-180px)] items-center py-12 md:grid-cols-2">
      <div className="hidden pr-8 md:block">
        <div className="kicker">Return to your SEO workspace</div>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">Welcome back</h1>
        <p className="mt-3 text-slate-600">Continue monitoring active jobs, finding regressions, and sharing polished reports.</p>
      </div>
      <div className="card p-6 md:p-8">
        <h2 className="text-2xl font-semibold">Sign in</h2>
        {banner && <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{banner}</p>}
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <input className="input" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required />
          <input className="input" placeholder="Password" type="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} required />
          {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button className="btn-primary w-full" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
        </form>
        <p className="mt-4 text-sm text-slate-600">No account? <Link className="font-medium text-brand-700" href="/signup">Create one</Link></p>
      </div>
    </div>
  );
}
