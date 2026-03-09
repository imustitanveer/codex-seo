import Link from 'next/link';

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-slate-500 md:flex-row md:px-6">
        <p>© {new Date().getFullYear()} SearchPilot. Built for modern SEO teams.</p>
        <div className="flex items-center gap-4">
          <Link href="/signin" className="hover:text-slate-700">Sign in</Link>
          <Link href="/signup" className="hover:text-slate-700">Get started</Link>
          <Link href="/dashboard" className="hover:text-slate-700">Dashboard</Link>
        </div>
      </div>
    </footer>
  );
}
