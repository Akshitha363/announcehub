import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, ArrowRight } from 'lucide-react';
import CategoryBadge from '../common/CategoryBadge';
import StatusBadge from '../common/StatusBadge';
import { formatDateOnly, formatDateTime } from '../../utils/dateUtils';

export default function AnnouncementCard({ announcement, isPublic = false }) {
  const detailPath = isPublic
    ? `/announcements/${announcement.id}`
    : `/admin/announcements/${announcement.id}`;

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-sm">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CategoryBadge category={announcement.category} />
          {!isPublic && (
            <StatusBadge
              status={announcement.effective_status || announcement.status}
              isExpired={announcement.is_expired}
            />
          )}
        </div>

        <Link to={detailPath} className="mt-3 block focus:outline-none">
          <h3 className="line-clamp-2 text-base font-semibold text-slate-900 transition group-hover:text-blue-700">
            {announcement.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">
          {announcement.description}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            {isPublic
              ? `Published ${formatDateOnly(announcement.publish_date)}`
              : formatDateTime(announcement.publish_date)}
          </span>
          {announcement.expiry_date && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              Expires {formatDateOnly(announcement.expiry_date)}
            </span>
          )}
        </div>

        <Link
          to={detailPath}
          className="inline-flex items-center gap-1 font-medium text-blue-700 hover:text-blue-900"
        >
          Read more
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
