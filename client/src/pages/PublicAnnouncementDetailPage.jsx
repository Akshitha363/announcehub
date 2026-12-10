import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, AlertTriangle } from 'lucide-react';
import PublicLayout from '../components/layout/PublicLayout';
import CategoryBadge from '../components/common/CategoryBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { getAnnouncementById } from '../services/announcementService';
import { extractApiError } from '../services/api';
import { formatDateTime } from '../utils/dateUtils';

export default function PublicAnnouncementDetailPage() {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const data = await getAnnouncementById(id, { scope: 'public' });
        if (active) setItem(data);
      } catch (err) {
        const parsed = extractApiError(
          err,
          'This announcement is unavailable or has been archived.'
        );
        if (active) setError(parsed.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-3xl space-y-5">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to All Announcements
        </Link>

        {loading ? (
          <LoadingSpinner label="Loading announcement..." />
        ) : error ? (
          <EmptyState
            icon={AlertTriangle}
            title="Announcement Unavailable"
            description={error}
            action={
              <Link
                to="/"
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Browse Active Announcements
              </Link>
            }
          />
        ) : (
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CategoryBadge category={item.category} />
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                Published Notice
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {item.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-4 border-b border-slate-100 pb-5 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                Published {formatDateTime(item.publish_date)}
              </span>
              {item.expiry_date && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  Valid until {formatDateTime(item.expiry_date)}
                </span>
              )}
            </div>

            <div className="mt-6 whitespace-pre-wrap text-base leading-relaxed text-slate-700">
              {item.description}
            </div>
          </article>
        )}
      </div>
    </PublicLayout>
  );
}
