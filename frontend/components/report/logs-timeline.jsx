import { AlertTriangle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';

const levelTone = {
  info: { icon: Info, chip: 'bg-sky-100 text-sky-700 border-sky-200' },
  warn: { icon: TriangleAlert, chip: 'bg-amber-100 text-amber-700 border-amber-200' },
  error: { icon: AlertTriangle, chip: 'bg-red-100 text-red-700 border-red-200' }
};

export function LogsTimeline({ logs = [] }) {
  return (
    <div className="card p-5">
      <h3 className="text-lg font-semibold">Execution timeline</h3>
      <p className="mt-1 text-sm text-slate-500">Processing trace from queue to result persistence.</p>

      <div className="mt-4 max-h-96 space-y-2 overflow-y-auto pr-1">
        {logs.length ? logs.map((log, idx) => {
          const tone = levelTone[log.level] || levelTone.info;
          const Icon = tone.icon;
          return (
            <details key={idx} className="rounded-xl border border-slate-200 bg-slate-50 p-3" open={idx < 4}>
              <summary className="cursor-pointer list-none">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-slate-600" />
                    <span className="text-sm text-slate-800">{log.message}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${tone.chip}`}>{log.level}</span>
                    <span className="text-xs text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              </summary>
              {log.metadata && (
                <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-700">{JSON.stringify(log.metadata, null, 2)}</pre>
              )}
            </details>
          );
        }) : (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">No logs captured.</div>
        )}
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-slate-500"><CheckCircle2 className="h-3.5 w-3.5 text-brand-600" />Logs include backend milestones and execution metadata.</div>
    </div>
  );
}
