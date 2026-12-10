import React from 'react';

const ACCENTS = {
  navy: 'bg-slate-900/5 text-slate-800',
  emerald: 'bg-emerald-50 text-emerald-700',
  blue: 'bg-blue-50 text-blue-700',
  zinc: 'bg-zinc-100 text-zinc-700',
  amber: 'bg-amber-50 text-amber-700',
};

export default function StatCard({
  label,
  value,
  subtext,
  icon: Icon,
  accent = 'navy',
  onClick,
}) {
  const accentClass = ACCENTS[accent] || ACCENTS.navy;
  const Wrapper = onClick ? 'button' : 'div';

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`flex w-full items-start justify-between rounded-xl border border-slate-200 bg-white p-5 text-left shadow-xs transition ${
        onClick ? 'cursor-pointer hover:border-blue-300 hover:shadow-sm' : ''
      }`}
    >
      <div>
        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
          {label}
        </p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          {value}
        </p>
        {subtext && <p className="mt-1.5 text-xs text-slate-500">{subtext}</p>}
      </div>
      {Icon && (
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accentClass}`}>
          <Icon className="h-5 w-5" />
        </div>
      )}
    </Wrapper>
  );
}
