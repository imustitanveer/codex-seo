'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Activity, Clock3, ShieldAlert, Trophy } from 'lucide-react';
import { AuthGuard } from '@/components/auth-guard';
import { UrlSubmissionPanel } from '@/components/url-submission-panel';
import { JobTable } from '@/components/job-table';
import { LoadingPanel, ErrorPanel } from '@/components/ui/state-panel';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { seoApi } from '@/services/seo-api';
import { useAuth } from '@/providers/auth-provider';

const statuses = ['all', 'queued', 'running', 'completed', 'failed'];

export default function DashboardPage() {
  const { token, user } = useAuth();
  const router = useRouter();
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');

  const jobsQuery = useQuery({
    queryKey: ['jobs', status],
    queryFn: () => seoApi.listJobs({ token, status, limit: 100 }),
    enabled: Boolean(token),
    refetchInterval: 8000
  });

  const jobs = jobsQuery.data?.jobs || [];
  const filtered = useMemo(() => {
    if (!search.trim()) return jobs;
    const s = search.toLowerCase();
    return jobs.filter((job) => [job.endpoint, job.input?.url, job.jobId].filter(Boolean).join(' ').toLowerCase().includes(s));
  }, [jobs, search]);

  const completed = jobs.filter((j) => j.status === 'completed');
  const avgScore = completed.length ? Math.round(completed.reduce((a, b) => a + (b.resultJson?.score || 0), 0) / completed.length) : 0;
  const runningCount = jobs.filter((j) => j.status === 'running').length;
  const failedCount = jobs.filter((j) => j.status === 'failed').length;

  return (
    <AuthGuard>
      <div className="app-shell space-y-6 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">SEO Operations Dashboard</h1>
            <p className="text-slate-600">Welcome back, {user?.name?.split(' ')[0] || 'there'}. Track live jobs and performance trends.</p>
          </div>
          <Link href="/profile" className="btn-secondary">Manage Profile</Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={Activity} title="Total jobs" value={jobs.length} tone="default" />
          <StatCard icon={Clock3} title="Running" value={runningCount} tone="blue" />
          <StatCard icon={Trophy} title="Avg score" value={avgScore} tone="green" />
          <StatCard icon={ShieldAlert} title="Failed" value={failedCount} tone="red" />
        </div>

        <UrlSubmissionPanel onJobCreated={(res) => router.push(`/dashboard/jobs/${res.jobId}`)} />

        <div className="card p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {statuses.map((item) => (
                <button
                  key={item}
                  onClick={() => setStatus(item)}
                  className={`rounded-lg border px-3 py-1.5 text-sm capitalize transition ${status === item ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                >
                  {item}
                </button>
              ))}
            </div>
            <input className="input w-full lg:max-w-xs" placeholder="Search by URL, job ID, endpoint..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        {jobsQuery.isLoading ? (
          <LoadingPanel message="Loading your latest job history..." />
        ) : jobsQuery.error ? (
          <ErrorPanel title="Unable to load jobs" message={jobsQuery.error.message} />
        ) : (
          <JobTable jobs={filtered} />
        )}
      </div>
    </AuthGuard>
  );
}

function StatCard({ icon: Icon, title, value, tone }) {
  const tones = {
    default: 'from-slate-100 to-white text-slate-700',
    blue: 'from-blue-100 to-white text-blue-700',
    green: 'from-emerald-100 to-white text-emerald-700',
    red: 'from-red-100 to-white text-red-700'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 220, damping: 18 }}
      className="premium-panel p-4"
    >
      <div className={`inline-flex rounded-lg bg-gradient-to-r p-2 ${tones[tone] || tones.default}`}>
        <Icon className="h-4 w-4" />
      </div>
      <p className="mt-3 text-xs uppercase tracking-wide text-slate-500">{title}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight"><AnimatedNumber value={value} /></p>
      <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100">
        <div className={`h-full rounded-full bg-gradient-to-r ${
          tone === "green" ? "from-emerald-400 to-brand-500" : tone === "blue" ? "from-blue-400 to-cyan-500" : tone === "red" ? "from-rose-400 to-red-500" : "from-slate-400 to-slate-500"
        }`} style={{ width: `${Math.min(100, Number(value || 0) > 0 ? 70 : 20)}%` }} />
      </div>
    </motion.div>
  );
}
