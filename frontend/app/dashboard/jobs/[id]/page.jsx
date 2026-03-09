'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import ReactMarkdown from 'react-markdown';
import { AlertTriangle, FileDown, Flag, Gauge, ListTree, Timer } from 'lucide-react';
import { AuthGuard } from '@/components/auth-guard';
import { seoApi } from '@/services/seo-api';
import { StatusBadge } from '@/components/status-badge';

const severityColors = { critical: '#ef4444', high: '#f97316', medium: '#f59e0b', low: '#10b981', info: '#64748b' };

export default function JobDetailPage() {
  const { id } = useParams();
  const query = useQuery({
    queryKey: ['job', id],
    queryFn: () => seoApi.getJob(id),
    refetchInterval: (q) => {
      const status = q.state.data?.job?.status;
      return status === 'running' || status === 'queued' ? 5000 : false;
    }
  });

  const job = query.data?.job;
  const findings = job?.resultJson?.findings || [];

  const severityData = useMemo(() => {
    const map = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
    findings.forEach((f) => {
      map[f.severity || 'info'] += 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value })).filter((x) => x.value > 0);
  }, [findings]);

  const categoryData = useMemo(() => {
    const map = {};
    findings.forEach((f) => {
      const c = f.category || 'general';
      map[c] = (map[c] || 0) + 1;
    });
    return Object.entries(map).map(([category, count]) => ({ category, count }));
  }, [findings]);

  const score = job?.resultJson?.score;

  return (
    <AuthGuard>
      <div className="app-shell space-y-6 py-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <Link href="/dashboard" className="text-sm text-brand-700 hover:underline">← Back to dashboard</Link>
            <h1 className="mt-2 text-3xl font-semibold capitalize">{job?.endpoint || 'SEO Job'} report</h1>
            <p className="mt-1 text-sm text-slate-600">Job ID: <span className="font-mono text-xs">{id}</span></p>
          </div>
          {job && <StatusBadge status={job.status} />}
        </div>

        {query.isLoading ? (
          <div className="grid gap-3">
            <div className="skeleton h-24" />
            <div className="skeleton h-72" />
            <div className="skeleton h-72" />
          </div>
        ) : query.error ? (
          <div className="empty-state">
            <p className="text-base font-semibold text-red-700">Unable to load job</p>
            <p className="mt-1 text-sm text-red-600">{query.error.message}</p>
          </div>
        ) : !job ? (
          <div className="empty-state">
            <p className="text-base font-semibold">Job not found</p>
            <p className="mt-1 text-sm text-slate-500">It may have expired or the ID is invalid.</p>
          </div>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Metric icon={Gauge} title="Score" value={score ?? '-'} highlight />
              <Metric icon={Flag} title="Severity" value={job.resultJson?.severity || '-'} />
              <Metric icon={Timer} title="Created" value={new Date(job.createdAt).toLocaleString()} small />
              <Metric icon={ListTree} title="Findings" value={findings.length} />
            </div>

            <div className="card p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">Optimization score</p>
                  <p className="text-xs text-slate-500">Calculated from the generated SEO report payload.</p>
                </div>
                <button className="btn-secondary"><FileDown className="mr-2 h-4 w-4" />Copy markdown</button>
              </div>
              <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-brand-500 to-blue-500" style={{ width: `${Math.max(0, Math.min(Number(score || 0), 100))}%` }} />
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              <div className="card h-[320px] p-4">
                <h3 className="font-semibold">Severity distribution</h3>
                {severityData.length ? (
                  <ResponsiveContainer width="100%" height="90%">
                    <PieChart>
                      <Pie data={severityData} dataKey="value" nameKey="name" outerRadius={95} innerRadius={55}>
                        {severityData.map((entry) => <Cell key={entry.name} fill={severityColors[entry.name]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyMini text="No severity data available" />
                )}
              </div>
              <div className="card h-[320px] p-4">
                <h3 className="font-semibold">Category heatmap</h3>
                {categoryData.length ? (
                  <ResponsiveContainer width="100%" height="90%">
                    <BarChart data={categoryData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="category" tick={{ fontSize: 11 }} interval={0} angle={-18} textAnchor="end" height={64} />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <EmptyMini text="No category breakdown yet" />
                )}
              </div>
            </div>

            <div className="grid gap-4 xl:grid-cols-2">
              <div className="card p-5">
                <h3 className="font-semibold">Executive summary</h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">{job.resultJson?.summary || 'No summary yet.'}</p>
                <h4 className="mt-6 text-sm font-semibold uppercase tracking-wide text-slate-500">Recommendations</h4>
                <ul className="mt-3 space-y-2 text-sm text-slate-700">
                  {(job.resultJson?.recommendations || []).map((rec, idx) => (
                    <li key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3">{rec}</li>
                  ))}
                </ul>
              </div>
              <div className="card p-5">
                <h3 className="font-semibold">Execution timeline</h3>
                <div className="mt-3 max-h-80 space-y-2 overflow-y-auto pr-1">
                  {(job.logs || []).map((log, idx) => (
                    <div key={idx} className="relative rounded-xl border border-slate-200 p-3 text-xs">
                      <span className="status-dot absolute left-3 top-3 bg-brand-500" />
                      <div className="ml-4 flex justify-between gap-2"><span className="font-semibold uppercase text-slate-500">{log.level}</span><span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span></div>
                      <p className="ml-4 mt-1 text-sm text-slate-700">{log.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="card p-5">
              <h3 className="font-semibold">Formatted report</h3>
              <div className="prose mt-4 max-w-none prose-slate text-sm">
                <ReactMarkdown>{job.resultMarkdown || 'No markdown report yet.'}</ReactMarkdown>
              </div>
            </div>

            {job.error && (
              <div className="card border-red-200 bg-red-50 p-5 text-sm text-red-700">
                <div className="flex items-center gap-2"><AlertTriangle className="h-4 w-4" /><h3 className="font-semibold">Execution error</h3></div>
                <pre className="mt-2 whitespace-pre-wrap">{JSON.stringify(job.error, null, 2)}</pre>
              </div>
            )}
          </>
        )}
      </div>
    </AuthGuard>
  );
}

function Metric({ icon: Icon, title, value, small, highlight }) {
  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">{title}</p>
          <p className={`mt-1 font-semibold ${small ? 'text-sm' : 'text-2xl'} ${highlight ? 'text-brand-700' : 'text-slate-900'}`}>{value}</p>
        </div>
        <div className="rounded-lg bg-slate-100 p-2 text-slate-600"><Icon className="h-4 w-4" /></div>
      </div>
    </div>
  );
}

function EmptyMini({ text }) {
  return <div className="flex h-full items-center justify-center text-sm text-slate-500">{text}</div>;
}
