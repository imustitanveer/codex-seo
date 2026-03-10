import { AlertTriangle, Inbox, LoaderCircle } from 'lucide-react';

export function LoadingPanel({ message = 'Loading...' }) {
  return (
    <div className="empty-state">
      <LoaderCircle className="h-7 w-7 animate-spin text-brand-600" />
      <p className="mt-3 text-sm text-slate-600">{message}</p>
    </div>
  );
}

export function ErrorPanel({ title = 'Something went wrong', message = 'Please retry.' }) {
  return (
    <div className="empty-state border-red-200 bg-red-50">
      <AlertTriangle className="h-7 w-7 text-red-600" />
      <p className="mt-3 text-base font-semibold text-red-700">{title}</p>
      <p className="mt-1 text-sm text-red-600">{message}</p>
    </div>
  );
}

export function EmptyPanel({ title = 'No data yet', message = 'Try adjusting filters.' }) {
  return (
    <div className="empty-state">
      <Inbox className="h-7 w-7 text-slate-400" />
      <p className="mt-3 text-base font-semibold">{title}</p>
      <p className="mt-1 text-sm text-slate-500">{message}</p>
    </div>
  );
}
