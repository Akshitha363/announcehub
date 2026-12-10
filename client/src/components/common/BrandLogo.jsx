import React from 'react';
import { Megaphone } from 'lucide-react';

export default function BrandLogo({ compact = false, subtitle = null }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-700 to-indigo-900 text-white shadow-sm ring-1 ring-blue-800/20">
        <Megaphone className="h-4.5 w-4.5" strokeWidth={2.2} />
      </div>
      {!compact && (
        <div className="leading-tight">
          <span className="block text-[15px] font-bold tracking-tight text-slate-900">
            Announce<span className="text-blue-700">Hub</span>
          </span>
          {subtitle && (
            <span className="block text-[11px] font-medium text-slate-500">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
