import { CheckCircle2, Sparkles, Target } from 'lucide-react';
import { SeverityChip } from '@/components/report/severity-chip';

export function ExecutiveSummaryCard({ summary, score, severity, priorities = [], strengths = [] }) {
  return (
    <div className="premium-panel p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="kicker">Executive summary</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight">SEO health snapshot</h2>
        </div>
        <div className="flex items-center gap-2">
          <SeverityChip severity={severity} />
          <span className="rounded-full border border-brand-200 bg-white px-3 py-1 text-sm font-semibold text-brand-700">Score {score ?? 'n/a'}</span>
        </div>
      </div>

      <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-700">{summary || 'No summary provided for this job.'}</p>

      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        <div className="rounded-xl border border-red-200 bg-red-50/70 p-4">
          <div className="flex items-center gap-2 text-red-700"><Target className="h-4 w-4" /><p className="text-xs font-semibold uppercase tracking-wide">Top priority issues</p></div>
          <ul className="mt-2 space-y-2 text-sm text-slate-800">
            {priorities.length ? priorities.map((item, i) => <li key={i}>• {item.message}</li>) : <li>• No major issues surfaced.</li>}
          </ul>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div className="flex items-center gap-2 text-emerald-700"><CheckCircle2 className="h-4 w-4" /><p className="text-xs font-semibold uppercase tracking-wide">What looks strong</p></div>
          <ul className="mt-2 space-y-2 text-sm text-slate-800">
            {strengths.length ? strengths.map((item, i) => <li key={i}>• {item.message}</li>) : <li>• Add more informational strengths over time.</li>}
          </ul>
        </div>
      </div>

      <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
        <Sparkles className="h-3.5 w-3.5 text-brand-600" />
        Summary adapted from structured result data for decision-ready reporting.
      </div>
    </div>
  );
}
