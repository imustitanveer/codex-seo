'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useAuth } from '@/providers/auth-provider';
import { API_BASE_URL } from '@/lib/config';

function Avatar({ user }) {
  if (user?.profilePicture) {
    return <img src={`${API_BASE_URL}${user.profilePicture}`} alt="avatar" className="h-8 w-8 rounded-full object-cover" />;
  }
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
      {user?.name?.slice(0, 1)?.toUpperCase() || 'U'}
    </div>
  );
}

export function SiteNavbar() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const links = [
    { href: '/#features', label: 'Features' },
    { href: '/#workflow', label: 'Workflow' },
    { href: '/#results', label: 'Reports' }
  ];

  const handleLogout = async () => {
    setIsSigningOut(true);
    await logout();
    setOpen(false);
    setMobileOpen(false);
    setIsSigningOut(false);
    router.replace('/signin?logout=success');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="app-shell flex items-center justify-between py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight text-ink">SearchPilot</Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-slate-600 transition hover:text-slate-900">
              {link.label}
            </Link>
          ))}
        </nav>

        <button onClick={() => setMobileOpen((s) => !s)} className="rounded-lg border border-slate-200 p-2 md:hidden">
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <div className="hidden md:block">
          {!isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link className="btn-secondary" href="/signin">Sign in</Link>
              <Link className="btn-primary" href="/signup">Start free</Link>
            </div>
          ) : (
            <div className="relative">
              <button onClick={() => setOpen((prev) => !prev)} className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm">
                <Avatar user={user} />
                <span className="max-w-28 truncate">{user?.name || 'Account'}</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              {open && (
                <div className="absolute right-0 mt-2 w-44 rounded-xl border border-slate-200 bg-white p-1 shadow-soft">
                  <Link onClick={() => setOpen(false)} href="/dashboard" className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100">Dashboard</Link>
                  <Link onClick={() => setOpen(false)} href="/profile" className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100">Edit Profile</Link>
                  <button
                    onClick={handleLogout}
                    disabled={isSigningOut}
                    className="block w-full rounded-lg px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 disabled:opacity-60"
                  >
                    {isSigningOut ? 'Signing out...' : 'Logout'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {mobileOpen && (
        <div className="app-shell space-y-3 border-t border-slate-200 py-3 md:hidden">
          <div className="flex flex-wrap gap-2">
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-700">
                {link.label}
              </Link>
            ))}
          </div>
          {!isAuthenticated ? (
            <div className="flex gap-2">
              <Link className="btn-secondary flex-1" href="/signin">Sign in</Link>
              <Link className="btn-primary flex-1" href="/signup">Start free</Link>
            </div>
          ) : (
            <div className="grid gap-2">
              <div className="flex gap-2">
                <Link className="btn-secondary flex-1" href="/dashboard">Dashboard</Link>
                <Link className="btn-secondary flex-1" href="/profile">Profile</Link>
              </div>
              <button className="btn-secondary text-red-600" onClick={handleLogout} disabled={isSigningOut}>
                {isSigningOut ? 'Signing out...' : 'Logout'}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
