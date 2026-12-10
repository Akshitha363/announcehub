import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import AdminLayout from '../components/layout/AdminLayout';
import AnnouncementForm from '../components/announcements/AnnouncementForm';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import {
  getAnnouncementById,
  updateAnnouncement,
} from '../services/announcementService';
import { extractApiError } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function EditAnnouncementPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setLoadError('');
      try {
        const data = await getAnnouncementById(id);
        if (active) setItem(data);
      } catch (err) {
        const parsed = extractApiError(err, 'Announcement could not be loaded.');
        if (active) setLoadError(parsed.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      const updated = await updateAnnouncement(id, payload);
      toast.success(`Updated "${updated.title}".`, 'Changes Saved');
      navigate(`/admin/announcements/${updated.id}`);
    } catch (err) {
      const parsed = extractApiError(err, 'Failed to update announcement.');
      if (Object.keys(parsed.fieldErrors).length > 0) {
        setServerErrors(parsed.fieldErrors);
      }
      toast.error(parsed.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminLayout
      title="Edit Announcement"
      subtitle="Modify content, category, status, or scheduled dates"
    >
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          to={`/admin/announcements/${id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Details
        </Link>

        {loading ? (
          <LoadingSpinner label="Loading announcement..." />
        ) : loadError ? (
          <EmptyState
            icon={AlertTriangle}
            title="Announcement unavailable"
            description={loadError}
            action={
              <Link
                to="/admin/announcements"
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Return to List
              </Link>
            }
          />
        ) : item.status === 'Archived' ? (
          <EmptyState
            icon={AlertTriangle}
            title="Archived announcements cannot be edited directly"
            description="Restore this announcement from the Archive page first to make edits."
            action={
              <Link
                to="/admin/archived"
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Go to Archive
              </Link>
            }
          />
        ) : (
          <AnnouncementForm
            initialValues={item}
            onSubmit={handleUpdate}
            onCancel={() => navigate(`/admin/announcements/${id}`)}
            submitting={submitting}
            submitLabel="Save Changes"
            serverErrors={serverErrors}
          />
        )}
      </div>
    </AdminLayout>
  );
}
