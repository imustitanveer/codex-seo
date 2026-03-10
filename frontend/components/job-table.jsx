import Link from 'next/link';
import { ExternalLink, Search } from 'lucide-react';
import { StatusBadge } from '@/components/status-badge';

export function JobTable({ jobs = [] }) {
  if (!jobs.length) {
    return (
      <div className="empty-state">
        <Search className="h-8 w-8 text-slate-400" />
        <h3 className="mt-3 text-lg font-semibold">No jobs found</h3>
        <p className="mt-1 max-w-md text-sm text-slate-500">Try a different filter or submit a new SEO run to start building your analytics history.</p>
      </div>
    );
  }

  return (
    <>
      <div className="premium-panel hidden overflow-hidden lg:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100/80 text-slate-600">
            <tr>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Input</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.jobId} className="border-t border-slate-100 hover:bg-slate-50/70">
                <td className="px-4 py-3 font-medium capitalize">{job.endpoint}</td>
                <td className="max-w-[320px] truncate px-4 py-3 text-slate-600">{job.input?.url || job.input?.options?.origin || '-'}</td>
                <td className="px-4 py-3"><StatusBadge status={job.status} /></td>
                <td className="px-4 py-3 font-semibold">{job.resultJson?.score ?? '-'}</td>
                <td className="px-4 py-3 text-slate-500">{new Date(job.createdAt).toLocaleString()}</td>
                <td className="px-4 py-3"><Link href={`/dashboard/jobs/${job.jobId}`} className="inline-flex items-center gap-1 text-brand-700 hover:underline">View <ExternalLink className="h-3.5 w-3.5" /></Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 lg:hidden">
        {jobs.map((job) => (
          <Link key={job.jobId} href={`/dashboard/jobs/${job.jobId}`} className="card p-4 transition hover:-translate-y-0.5 hover:shadow-xl">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold capitalize">{job.endpoint}</p>
              <StatusBadge status={job.status} />
            </div>
            <p className="mt-2 truncate text-sm text-slate-600">{job.input?.url || job.input?.options?.origin || '-'}</p>
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>Score: <span className="font-semibold text-slate-700">{job.resultJson?.score ?? '-'}</span></span>
              <span>{new Date(job.createdAt).toLocaleDateString()}</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
