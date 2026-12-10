import React, { useEffect, useState, useCallback } from 'react';
import { Megaphone, SearchX, FolderX } from 'lucide-react';
import PublicLayout from '../components/layout/PublicLayout';
import SearchFilterBar from '../components/announcements/SearchFilterBar';
import AnnouncementCard from '../components/announcements/AnnouncementCard';
import Pagination from '../components/common/Pagination';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { getAnnouncements } from '../services/announcementService';
import { extractApiError } from '../services/api';

export default function PublicPortalPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('publish_date_desc');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 6, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPublicAnnouncements = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getAnnouncements({
        scope: 'public',
        search: search || undefined,
        category: category || undefined,
        sort,
        page,
        limit: 6,
      });
      setItems(result.items);
      setMeta(result.meta);
    } catch (err) {
      setError(extractApiError(err, 'Failed to load public announcements.').message);
    } finally {
      setLoading(false);
    }
  }, [search, category, sort, page]);

  useEffect(() => {
    fetchPublicAnnouncements();
  }, [fetchPublicAnnouncements]);

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setSort('publish_date_desc');
    setPage(1);
  };

  return (
    <PublicLayout>
      <div className="mb-8 rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-blue-50/70 p-6 shadow-xs sm:p-8">
        <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-800">
          Public Notice Board
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Official Announcements & Updates
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Stay informed with verified platform notices, scheduled maintenance windows,
          academic deadlines, and upcoming organization events.
        </p>
      </div>

      <div className="space-y-6">
        <SearchFilterBar
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          category={category}
          onCategoryChange={(val) => {
            setCategory(val);
            setPage(1);
          }}
          sort={sort}
          onSortChange={(val) => {
            setSort(val);
            setPage(1);
          }}
          showStatusFilter={false}
          onResetFilters={resetFilters}
        />

        {loading ? (
          <LoadingSpinner label="Loading published announcements..." />
        ) : error ? (
          <EmptyState
            icon={Megaphone}
            title="Unable to load announcements"
            description={error}
            action={
              <button
                type="button"
                onClick={fetchPublicAnnouncements}
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Try Again
              </button>
            }
          />
        ) : items.length === 0 ? (
          search ? (
            <EmptyState
              icon={SearchX}
              title="No matching announcements"
              description={`No published announcements matched "${search}".`}
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Clear search
                </button>
              }
            />
          ) : category ? (
            <EmptyState
              icon={FolderX}
              title={`No ${category} announcements`}
              description={`There are currently no active announcements in the ${category} category.`}
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  View all categories
                </button>
              }
            />
          ) : (
            <EmptyState
              icon={Megaphone}
              title="No published announcements yet"
              description="Check back soon for new updates. Administrators can sign in to publish or schedule announcements."
            />
          )
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {items.map((item) => (
                <AnnouncementCard key={item.id} announcement={item} isPublic />
              ))}
            </div>
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                total={meta.total}
                limit={meta.limit}
                onPageChange={(nextPage) => setPage(nextPage)}
              />
            </div>
          </>
        )}
      </div>
    </PublicLayout>
  );
}
