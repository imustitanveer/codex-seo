import clsx from 'clsx';
import { AlertTriangle, CircleDot, Info, ShieldAlert, TriangleAlert } from 'lucide-react';
import { severityTone } from '@/utils/report-helpers';

const iconMap = {
  critical: ShieldAlert,
  high: TriangleAlert,
  medium: AlertTriangle,
  low: CircleDot,
  info: Info
};

export function SeverityChip({ severity = 'info' }) {
  const tone = severityTone[severity] || severityTone.info;
  const Icon = iconMap[severity] || Info;

  return (
    <span className={clsx('inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold', tone.chip)}>
      <Icon className="h-3.5 w-3.5" />
      {tone.label}
    </span>
  );
}
