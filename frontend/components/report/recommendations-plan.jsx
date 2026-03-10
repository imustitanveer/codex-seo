import { CheckCircle2 } from 'lucide-react';
import { classifyRecommendation } from '@/utils/report-helpers';

const tone = {
  'Quick win': 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Strategic: 'border-amber-200 bg-amber-50 text-amber-700',
  Maintenance: 'border-slate-200 bg-slate-50 text-slate-700'
};

export function RecommendationsPlan({ recommendations = [] }) {
  return (
    <div className="card p-5">
      <h3 className="text-lg font-semibold">Action plan</h3>
      <p className="mt-1 text-sm text-slate-500">Heuristic prioritization by estimated impact and effort.</p>

      <div className="mt-4 space-y-3">
        {recommendations.length ? recommendations.map((text, idx) => {
          const meta = classifyRecommendation(text);
          return (
            <div key={idx} className="rounded-xl border border-slate-200 bg-white p-4 transition hover:-translate-y-0.5 hover:shadow-lg">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-brand-200 bg-brand-50 px-2 py-1 text-xs font-semibold text-brand-700">Priority {idx + 1}</span>
                <span className={`rounded-full border px-2 py-1 text-xs font-semibold ${tone[meta.priority]}`}>{meta.priority}</span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-600">{meta.impact}</span>
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-600">{meta.effort}</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-brand-600" />
                <p className="text-sm text-slate-800">{text}</p>
              </div>
            </div>
          );
        }) : <p className="text-sm text-slate-500">No recommendations generated.</p>}
      </div>
    </div>
  );
}
