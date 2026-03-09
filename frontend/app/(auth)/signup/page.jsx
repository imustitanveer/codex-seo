'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { authApi } from '@/services/auth-api';
import { useAuth } from '@/providers/auth-provider';

export default function SignupPage() {
  const router = useRouter();
  const { saveAuth } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authApi.signup(form);
      const token = res?.data?.token;
      const user = res?.data?.user;
      if (!token) throw new Error('No token returned');
      saveAuth(token, user);
      router.push('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to sign up');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell grid min-h-[calc(100vh-180px)] items-center py-12 md:grid-cols-2">
      <div className="hidden pr-8 md:block">
        <div className="kicker">Start your SEO intelligence workspace</div>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">Create your account</h1>
        <p className="mt-3 text-slate-600">Run asynchronous audits, track technical debt, and communicate impact clearly.</p>
      </div>
      <div className="card p-6 md:p-8">
        <h2 className="text-2xl font-semibold">Create account</h2>
        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <input className="input" placeholder="Full name" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} required />
          <input className="input" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} required />
          <input className="input" placeholder="Password (8+ chars)" type="password" value={form.password} onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))} required minLength={8} />
          {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button className="btn-primary w-full" disabled={loading}>{loading ? 'Creating account...' : 'Create account'}</button>
        </form>
        <p className="mt-4 text-sm text-slate-600">Already have an account? <Link className="font-medium text-brand-700" href="/signin">Sign in</Link></p>
      </div>
    </div>
  );
}
