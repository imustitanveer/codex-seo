import './globals.css';
import { QueryProvider } from '@/providers/query-provider';
import { AuthProvider } from '@/providers/auth-provider';
import { SiteNavbar } from '@/components/site-navbar';
import { SiteFooter } from '@/components/site-footer';

export const metadata = {
  title: 'SearchPilot - SEO Intelligence Platform',
  description: 'Asynchronous SEO audits, technical diagnostics, and AI-search readiness reports.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="gradient-surface min-h-screen">
        <QueryProvider>
          <AuthProvider>
            <SiteNavbar />
            <main>{children}</main>
            <SiteFooter />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
