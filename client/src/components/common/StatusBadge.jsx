import React from 'react';
import { CheckCircle2, Clock, FileEdit, Archive, AlertTriangle } from 'lucide-react';

const STATUS_STYLES = {
  Published: {
    classes: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2,
    label: 'Published',
  },
  Scheduled: {
    classes: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: Clock,
    label: 'Scheduled',
  },
  Draft: {
    classes: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: FileEdit,
    label: 'Draft',
  },
  Archived: {
    classes: 'bg-zinc-100 text-zinc-600 border-zinc-200',
    icon: Archive,
    label: 'Archived',
  },
};

export default function StatusBadge({ status, isExpired = false }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.Draft;
  const Icon = config.icon;

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5">
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.classes}`}
      >
        <Icon className="h-3 w-3" />
        {config.label}
      </span>
      {isExpired && status !== 'Archived' && (
        <span
          className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700"
          title="Expiry date has passed"
        >
          <AlertTriangle className="h-3 w-3" />
          Expired
        </span>
      )}
    </div>
  );
}
