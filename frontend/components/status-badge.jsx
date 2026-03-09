import clsx from 'clsx';
import { AlertTriangle, CheckCircle2, Clock3, LoaderCircle } from 'lucide-react';

const styles = {
  queued: 'bg-amber-50 text-amber-700 border-amber-200',
  running: 'bg-blue-50 text-blue-700 border-blue-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  failed: 'bg-red-50 text-red-700 border-red-200'
};

const icons = {
  queued: Clock3,
  running: LoaderCircle,
  completed: CheckCircle2,
  failed: AlertTriangle
};

export function StatusBadge({ status = 'queued' }) {
  const Icon = icons[status] || Clock3;
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold capitalize', styles[status] || 'bg-slate-100 text-slate-700 border-slate-200')}>
      <Icon className={clsx('h-3.5 w-3.5', status === 'running' && 'animate-spin')} />
      {status}
    </span>
  );
}
