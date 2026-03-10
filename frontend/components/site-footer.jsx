'use client';

import Link from 'next/link';
import { useAuth } from '@/providers/auth-provider';

export function SiteFooter() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="border-t border-slate-200 bg-white/80 backdrop-blur">
      <div className="app-shell flex flex-col items-center justify-between gap-3 py-8 text-sm text-slate-500 md:flex-row">
        <p>© {new Date().getFullYear()} SearchPilot. Built for modern SEO teams.</p>
        {!isAuthenticated ? (
          <div className="flex items-center gap-4">
            <Link href="/signin" className="hover:text-slate-700">Sign in</Link>
            <Link href="/signup" className="hover:text-slate-700">Get started</Link>
            <Link href="/" className="hover:text-slate-700">Product tour</Link>
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="hover:text-slate-700">Dashboard</Link>
            <Link href="/profile" className="hover:text-slate-700">Profile</Link>
            <Link href="/dashboard" className="hover:text-slate-700">Run new audit</Link>
          </div>
        )}
      </div>
    </footer>
  );
}
