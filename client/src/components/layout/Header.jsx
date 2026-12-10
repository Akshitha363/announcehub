import React from 'react';
import { Link } from 'react-router-dom';
import { Menu, Plus, ExternalLink } from 'lucide-react';

export default function Header({ title, subtitle, onOpenMobileMenu }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-base font-semibold tracking-tight text-slate-900 sm:text-lg">
            {title}
          </h1>
          {subtitle && (
            <p className="hidden text-xs text-slate-500 sm:block">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <Link
          to="/"
          className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 sm:inline-flex"
        >
          <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
          Public View
        </Link>
        <Link
          to="/admin/announcements/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-800 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>New Announcement</span>
        </Link>
      </div>
    </header>
  );
}
