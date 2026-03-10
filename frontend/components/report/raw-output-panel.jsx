import { TerminalSquare } from 'lucide-react';

export function RawOutputPanel({ rawCodexOutput }) {
  if (!rawCodexOutput) return null;

  const usage = rawCodexOutput?.usage || null;
  const finalResponse = rawCodexOutput?.finalResponse || null;
  const items = rawCodexOutput?.items || [];

  return (
    <details className="card p-5">
      <summary className="cursor-pointer list-none">
        <div className="flex items-center gap-2 text-sm font-semibold"><TerminalSquare className="h-4 w-4 text-brand-700" />Debug: raw Codex output</div>
      </summary>

      <div className="mt-4 space-y-3">
        {usage && (
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Usage</h4>
            <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-700">{JSON.stringify(usage, null, 2)}</pre>
          </section>
        )}

        {finalResponse && (
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Final response</h4>
            <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-700">{finalResponse}</pre>
          </section>
        )}

        {items?.length > 0 && (
          <section className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Execution items</h4>
            <pre className="mt-2 max-h-72 overflow-auto rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-700">{JSON.stringify(items, null, 2)}</pre>
          </section>
        )}
      </div>
    </details>
  );
}
