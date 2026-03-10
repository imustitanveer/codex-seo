import { FolderKanban } from 'lucide-react';
import { SeverityChip } from '@/components/report/severity-chip';
import { groupFindings, severityTone } from '@/utils/report-helpers';

export function FindingsBoard({ findings = [] }) {
  const grouped = groupFindings(findings);

  if (!findings.length) {
    return (
      <div className="card p-5">
        <h3 className="text-lg font-semibold">Findings</h3>
        <p className="mt-2 text-sm text-slate-500">No findings were returned for this run.</p>
      </div>
    );
  }

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center gap-2">
        <FolderKanban className="h-4 w-4 text-brand-600" />
        <h3 className="text-lg font-semibold">Findings by category</h3>
      </div>

      <div className="space-y-4">
        {grouped.map((group) => (
          <details key={group.category} open className="rounded-xl border border-slate-200 bg-white">
            <summary className="cursor-pointer px-4 py-3 text-sm font-semibold capitalize">
              {group.category} <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{group.items.length}</span>
            </summary>
            <div className="grid gap-2 border-t border-slate-100 p-3">
              {group.items.map((item, idx) => {
                const tone = severityTone[item.severity || 'info'] || severityTone.info;
                return (
                  <div key={`${group.category}-${idx}`} className={`rounded-lg border border-slate-200 bg-slate-50 p-3 border-l-4 ${tone.accent}`}>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <SeverityChip severity={item.severity || 'info'} />
                      <span className="text-xs text-slate-500 capitalize">{group.category}</span>
                    </div>
                    <p className="text-sm text-slate-800">{item.message}</p>
                  </div>
                );
              })}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
