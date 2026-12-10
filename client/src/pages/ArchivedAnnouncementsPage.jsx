import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Archive, SearchX, Megaphone } from 'lucide-react';
import AdminLayout from '../components/layout/AdminLayout';
import SearchFilterBar from '../components/announcements/SearchFilterBar';
import AnnouncementTable from '../components/announcements/AnnouncementTable';
import Pagination from '../components/common/Pagination';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import {
  getArchivedAnnouncements,
  restoreAnnouncement,
} from '../services/announcementService';
import { extractApiError } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function ArchivedAnnouncementsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('updated_at_desc');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 8, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [restoreTarget, setRestoreTarget] = useState(null);
  const [restoring, setRestoring] = useState(false);

  const { toast } = useToast();

  const fetchArchived = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getArchivedAnnouncements({
        search: search || undefined,
        category: category || undefined,
        sort,
        page,
        limit: 8,
      });
      setItems(result.items);
      setMeta(result.meta);
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to load archived announcements.').message);
    } finally {
      setLoading(false);
    }
  }, [search, category, sort, page, toast]);

  useEffect(() => {
    fetchArchived();
  }, [fetchArchived]);

  const resetFilters = () => {
    setSearch('');
    setCategory('');
    setSort('updated_at_desc');
    setPage(1);
  };

  const handleConfirmRestore = async () => {
    if (!restoreTarget) return;
    setRestoring(true);
    try {
      const restored = await restoreAnnouncement(restoreTarget.id);
      toast.success(
        `"${restored.title}" was restored as ${restored.effective_status}.`,
        'Announcement Restored'
      );
      setRestoreTarget(null);
      fetchArchived();
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to restore announcement.').message);
    } finally {
      setRestoring(false);
    }
  };

  return (
    <AdminLayout
      title="Archived Announcements"
      subtitle="Historical announcements preserved safely outside active feeds"
    >
      <div className="space-y-5">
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
          <LoadingSpinner label="Loading archived records..." />
        ) : items.length === 0 ? (
          search || category ? (
            <EmptyState
              icon={SearchX}
              title="No matching archived announcements"
              description="No archived records matched your search or category filter."
              action={
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <EmptyState
              icon={Archive}
              title="No archived announcements"
              description="When announcements are archived, they remain preserved here with all original metadata and can be restored at any time."
              action={
                <Link
                  to="/admin/announcements"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Megaphone className="h-4 w-4" />
                  View Active Announcements
                </Link>
              }
            />
          )
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <AnnouncementTable
              items={items}
              isArchiveView
              onRestore={(item) => setRestoreTarget(item)}
            />
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              limit={meta.limit}
              onPageChange={(nextPage) => setPage(nextPage)}
            />
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(restoreTarget)}
        title="Restore Announcement"
        message={
          restoreTarget
            ? `Restore "${restoreTarget.title}" back to active announcements? Its status will be restored based on its publication schedule and prior state.`
            : ''
        }
        confirmLabel="Restore Announcement"
        variant="primary"
        loading={restoring}
        onConfirm={handleConfirmRestore}
        onCancel={() => setRestoreTarget(null)}
      />
    </AdminLayout>
  );
}
