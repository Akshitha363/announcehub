import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pencil,
  Send,
  Archive,
  RotateCcw,
  Calendar,
  Clock,
  AlertTriangle,
  Globe,
} from 'lucide-react';
import AdminLayout from '../components/layout/AdminLayout';
import StatusBadge from '../components/common/StatusBadge';
import CategoryBadge from '../components/common/CategoryBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';
import {
  getAnnouncementById,
  publishAnnouncement,
  archiveAnnouncement,
  restoreAnnouncement,
} from '../services/announcementService';
import { extractApiError } from '../services/api';
import { formatDateTime } from '../utils/dateUtils';
import { useToast } from '../context/ToastContext';

export default function AnnouncementDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmAction, setConfirmAction] = useState(null); // 'archive' | 'restore' | null
  const [processing, setProcessing] = useState(false);

  const loadAnnouncement = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAnnouncementById(id);
      setItem(data);
    } catch (err) {
      const parsed = extractApiError(err, 'Announcement not found.');
      setError(parsed.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadAnnouncement();
  }, [loadAnnouncement]);

  const handlePublishNow = async () => {
    setProcessing(true);
    try {
      const updated = await publishAnnouncement(id);
      setItem(updated);
      toast.success(`"${updated.title}" is now published.`, 'Announcement Published');
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to publish announcement.').message);
    } finally {
      setProcessing(false);
    }
  };

  const handleConfirmDialog = async () => {
    if (!confirmAction) return;
    setProcessing(true);
    try {
      if (confirmAction === 'archive') {
        const archived = await archiveAnnouncement(id);
        setItem(archived);
        toast.success('Announcement moved to archive.', 'Archived');
      } else if (confirmAction === 'restore') {
        const restored = await restoreAnnouncement(id);
        setItem(restored);
        toast.success(
          `Announcement restored as ${restored.effective_status}.`,
          'Restored'
        );
      }
      setConfirmAction(null);
    } catch (err) {
      toast.error(extractApiError(err, 'Operation failed.').message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <AdminLayout
      title="Announcement Details"
      subtitle="Full record metadata, lifecycle status, and administrative actions"
    >
      <div className="mx-auto max-w-4xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to={item?.status === 'Archived' ? '/admin/archived' : '/admin/announcements'}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {item?.status === 'Archived' ? 'Back to Archive' : 'Back to Announcements'}
          </Link>

          {item?.is_live && (
            <Link
              to={`/announcements/${item.id}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-900"
            >
              <Globe className="h-3.5 w-3.5" />
              View on Public Portal
            </Link>
          )}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading announcement details..." />
        ) : error ? (
          <EmptyState
            icon={AlertTriangle}
            title="Announcement not found"
            description={error}
            action={
              <button
                type="button"
                onClick={() => navigate('/admin/announcements')}
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Back to Announcements
              </button>
            }
          />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="border-b border-slate-200 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <CategoryBadge category={item.category} />
                  <StatusBadge
                    status={item.effective_status}
                    isExpired={item.is_expired}
                  />
                </div>
                <span className="text-xs font-mono text-slate-400">ID #{item.id}</span>
              </div>

              <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
                {item.title}
              </h2>

              <div className="mt-5 flex flex-wrap gap-2.5">
                {item.status !== 'Archived' ? (
                  <>
                    <Link
                      to={`/admin/announcements/${item.id}/edit`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    {item.effective_status !== 'Published' && (
                      <button
                        type="button"
                        disabled={processing}
                        onClick={handlePublishNow}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Publish Now
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={processing}
                      onClick={() => setConfirmAction('archive')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                    >
                      <Archive className="h-3.5 w-3.5" />
                      Archive
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    disabled={processing}
                    onClick={() => setConfirmAction('restore')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restore Announcement
                  </button>
                )}
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Announcement Content
              </h3>
              <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                {item.description}
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="flex items-center gap-1 text-xs font-medium text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    Publication Date
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-900">
                    {formatDateTime(item.publish_date)}
                  </p>
                </div>
                <div>
                  <p className="flex items-center gap-1 text-xs font-medium text-slate-500">
                    <Clock className="h-3.5 w-3.5" />
                    Expiry Date
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-900">
                    {item.expiry_date ? formatDateTime(item.expiry_date) : 'No expiry set'}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">Created At</p>
                  <p className="mt-1 text-xs font-semibold text-slate-900">
                    {formatDateTime(item.created_at)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    {item.archived_at ? 'Archived At' : 'Last Updated'}
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-900">
                    {formatDateTime(item.archived_at || item.updated_at)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(confirmAction)}
        title={
          confirmAction === 'archive' ? 'Archive Announcement' : 'Restore Announcement'
        }
        message={
          confirmAction === 'archive'
            ? `Archive "${item?.title}"? All original data will be preserved in the archive and hidden from the public portal.`
            : `Restore "${item?.title}" back to active announcements?`
        }
        confirmLabel={confirmAction === 'archive' ? 'Archive' : 'Restore'}
        variant={confirmAction === 'archive' ? 'danger' : 'primary'}
        loading={processing}
        onConfirm={handleConfirmDialog}
        onCancel={() => setConfirmAction(null)}
      />
    </AdminLayout>
  );
}
