import React from 'react';
import { Search, X } from 'lucide-react';
import { CATEGORIES } from '../../utils/validation';

export default function SearchFilterBar({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  showStatusFilter = true,
  onResetFilters,
}) {
  const hasFilters = Boolean(search || category || (showStatusFilter && status));

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className={showStatusFilter ? 'md:col-span-5' : 'md:col-span-6'}>
          <label htmlFor="announcement-search" className="sr-only">
            Search announcements
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="announcement-search"
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by title or description..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            />
          </div>
        </div>

        <div className={showStatusFilter ? 'md:col-span-2' : 'md:col-span-3'}>
          <label htmlFor="category-filter" className="sr-only">
            Filter by category
          </label>
          <select
            id="category-filter"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {showStatusFilter && (
          <div className="md:col-span-2">
            <label htmlFor="status-filter" className="sr-only">
              Filter by status
            </label>
            <select
              id="status-filter"
              value={status}
              onChange={(e) => onStatusChange(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
            >
              <option value="">All Active</option>
              <option value="Published">Published</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Draft">Draft</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
        )}

        <div className="md:col-span-3">
          <label htmlFor="sort-order" className="sr-only">
            Sort announcements
          </label>
          <select
            id="sort-order"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
          >
            <option value="publish_date_desc">Publish Date (Newest)</option>
            <option value="publish_date_asc">Publish Date (Oldest)</option>
            <option value="created_at_desc">Created Date (Newest)</option>
            <option value="created_at_asc">Created Date (Oldest)</option>
          </select>
        </div>
      </div>

      {hasFilters && onResetFilters && (
        <div className="mt-3 flex items-center justify-end">
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900"
          >
            <X className="h-3.5 w-3.5" />
            Clear active filters
          </button>
        </div>
      )}
    </div>
  );
}
