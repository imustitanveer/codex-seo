'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';

export function AuthGuard({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace('/signin');
    }
  }, [loading, isAuthenticated, router]);

  if (loading) {
    return <div className="mx-auto max-w-4xl px-4 py-16 text-sm text-slate-500">Loading session...</div>;
  }

  if (!isAuthenticated) return null;
  return children;
}
