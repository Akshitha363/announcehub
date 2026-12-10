import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, SearchX, FolderX, Megaphone } from 'lucide-react';
import AdminLayout from '../components/layout/AdminLayout';
import SearchFilterBar from '../components/announcements/SearchFilterBar';
import AnnouncementTable from '../components/announcements/AnnouncementTable';
import Pagination from '../components/common/Pagination';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import {
  getAnnouncements,
  publishAnnouncement,
  archiveAnnouncement,
} from '../services/announcementService';
import { extractApiError } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AnnouncementsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'publish_date_desc');
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 8, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [archiveTarget, setArchiveTarget] = useState(null);
  const [archiving, setArchiving] = useState(false);

  const { toast } = useToast();

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getAnnouncements({
        search: search || undefined,
        category: category || undefined,
        status: status || undefined,
        sort,
        page,
        limit: 8,
      });
      setItems(result.items);
      setMeta(result.meta);
    } catch (err) {
      const parsed = extractApiError(err, 'Failed to load announcements.');
      toast.error(parsed.message);
    } finally {
      setLoading(false);
    }
  }, [search, category, status, sort, page, toast]);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const updateQueryAndState = (updates) => {
    const next = {
      search: updates.search !== undefined ? updates.search : search,
      category: updates.category !== undefined ? updates.category : category,
      status: updates.status !== undefined ? updates.status : status,
      sort: updates.sort !== undefined ? updates.sort : sort,
      page: updates.page !== undefined ? updates.page : 1,
    };

    if (updates.search !== undefined) setSearch(updates.search);
    if (updates.category !== undefined) setCategory(updates.category);
    if (updates.status !== undefined) setStatus(updates.status);
    if (updates.sort !== undefined) setSort(updates.sort);
    setPage(next.page);

    const params = new URLSearchParams();
    if (next.search) params.set('search', next.search);
    if (next.category) params.set('category', next.category);
    if (next.status) params.set('status', next.status);
    if (next.sort && next.sort !== 'publish_date_desc') params.set('sort', next.sort);
    if (next.page > 1) params.set('page', String(next.page));
    setSearchParams(params, { replace: true });
  };

  const resetFilters = () => {
    updateQueryAndState({
      search: '',
      category: '',
      status: '',
      sort: 'publish_date_desc',
      page: 1,
    });
  };

  const handlePublishNow = async (item) => {
    try {
      await publishAnnouncement(item.id);
      toast.success(`"${item.title}" is now published.`, 'Announcement Published');
      fetchAnnouncements();
    } catch (err) {
      const parsed = extractApiError(err, 'Unable to publish announcement.');
      toast.error(parsed.message);
    }
  };

  const handleConfirmArchive = async () => {
    if (!archiveTarget) return;
    setArchiving(true);
    try {
      await archiveAnnouncement(archiveTarget.id);
      toast.success(
        `"${archiveTarget.title}" was moved to the archive.`,
        'Announcement Archived'
      );
      setArchiveTarget(null);
      fetchAnnouncements();
    } catch (err) {
      const parsed = extractApiError(err, 'Failed to archive announcement.');
      toast.error(parsed.message);
    } finally {
      setArchiving(false);
    }
  };

  const renderEmptyState = () => {
    if (search) {
      return (
        <EmptyState
          icon={SearchX}
          title="No matching announcements found"
          description={`No active announcements matched "${search}". Try adjusting your search query or clearing filters.`}
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Clear search & filters
            </button>
          }
        />
      );
    }

    if (category || status) {
      return (
        <EmptyState
          icon={FolderX}
          title="No announcements in this filter"
          description={`There are currently no announcements matching ${
            category ? `category "${category}"` : ''
          }${category && status ? ' and ' : ''}${status ? `status "${status}"` : ''}.`}
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Reset filters
            </button>
          }
        />
      );
    }

    return (
      <EmptyState
        icon={Megaphone}
        title="No active announcements"
        description="Get started by creating a new draft, scheduling a future update, or publishing an announcement immediately."
        action={
          <Link
            to="/admin/announcements/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="h-4 w-4" />
            Create Announcement
          </Link>
        }
      />
    );
  };

  return (
    <AdminLayout
      title="Announcements"
      subtitle="Search, filter, publish, edit, and archive portal announcements"
    >
      <div className="space-y-5">
        <SearchFilterBar
          search={search}
          onSearchChange={(val) => updateQueryAndState({ search: val, page: 1 })}
          category={category}
          onCategoryChange={(val) => updateQueryAndState({ category: val, page: 1 })}
          status={status}
          onStatusChange={(val) => updateQueryAndState({ status: val, page: 1 })}
          sort={sort}
          onSortChange={(val) => updateQueryAndState({ sort: val, page: 1 })}
          onResetFilters={resetFilters}
        />

        {loading ? (
          <LoadingSpinner label="Fetching announcements..." />
        ) : items.length === 0 ? (
          renderEmptyState()
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
            <AnnouncementTable
              items={items}
              onPublish={handlePublishNow}
              onArchive={(item) => setArchiveTarget(item)}
            />
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              limit={meta.limit}
              onPageChange={(nextPage) => updateQueryAndState({ page: nextPage })}
            />
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(archiveTarget)}
        title="Archive Announcement"
        message={
          archiveTarget
            ? `Are you sure you want to archive "${archiveTarget.title}"? It will be removed from public view and preserved safely in the archive.`
            : ''
        }
        confirmLabel="Archive Announcement"
        variant="danger"
        loading={archiving}
        onConfirm={handleConfirmArchive}
        onCancel={() => setArchiveTarget(null)}
      />
    </AdminLayout>
  );
}
