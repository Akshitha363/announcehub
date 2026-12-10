import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AdminLayout from '../components/layout/AdminLayout';
import AnnouncementForm from '../components/announcements/AnnouncementForm';
import { createAnnouncement } from '../services/announcementService';
import { extractApiError } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function CreateAnnouncementPage() {
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleCreate = async (payload) => {
    setSubmitting(true);
    setServerErrors({});
    try {
      const created = await createAnnouncement(payload);
      toast.success(
        `Announcement "${created.title}" created as ${created.effective_status}.`,
        'Announcement Created'
      );
      navigate(`/admin/announcements/${created.id}`);
    } catch (err) {
      const parsed = extractApiError(err, 'Failed to create announcement.');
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
      title="Create Announcement"
      subtitle="Draft, schedule for a future date, or publish immediately"
    >
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          to="/admin/announcements"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Announcements
        </Link>

        <AnnouncementForm
          onSubmit={handleCreate}
          onCancel={() => navigate('/admin/announcements')}
          submitting={submitting}
          submitLabel="Create Announcement"
          serverErrors={serverErrors}
        />
      </div>
    </AdminLayout>
  );
}
