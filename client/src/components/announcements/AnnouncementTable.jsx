import React from 'react';
import { Link } from 'react-router-dom';
import { Eye, Pencil, Archive, Send, RotateCcw } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import CategoryBadge from '../common/CategoryBadge';
import { formatDateTime } from '../../utils/dateUtils';

export default function AnnouncementTable({
  items,
  isArchiveView = false,
  onPublish,
  onArchive,
  onRestore,
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left">
          <thead className="bg-slate-50/80">
            <tr>
              <th className="px-5 py-3.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Announcement
              </th>
              <th className="px-4 py-3.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Category
              </th>
              <th className="px-4 py-3.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Status
              </th>
              <th className="px-4 py-3.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Publish Date
              </th>
              <th className="px-4 py-3.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                {isArchiveView ? 'Archived At' : 'Expiry Date'}
              </th>
              <th className="px-5 py-3.5 text-right text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {items.map((item) => {
              const effStatus = item.effective_status || item.status;
              const canPublish = !isArchiveView && effStatus !== 'Published';

              return (
                <tr key={item.id} className="transition hover:bg-slate-50/70">
                  <td className="max-w-xs px-5 py-4">
                    <Link
                      to={`/admin/announcements/${item.id}`}
                      className="block truncate text-sm font-semibold text-slate-900 hover:text-blue-700"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
                      {item.description}
                    </p>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <CategoryBadge category={item.category} />
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <StatusBadge status={effStatus} isExpired={item.is_expired} />
                  </td>
                  <td className="px-4 py-4 text-xs whitespace-nowrap text-slate-600">
                    {formatDateTime(item.publish_date)}
                  </td>
                  <td className="px-4 py-4 text-xs whitespace-nowrap text-slate-600">
                    {isArchiveView
                      ? formatDateTime(item.archived_at)
                      : item.expiry_date
                        ? formatDateTime(item.expiry_date)
                        : 'No expiry'}
                  </td>
                  <td className="px-5 py-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Link
                        to={`/admin/announcements/${item.id}`}
                        title="View details"
                        aria-label={`View ${item.title}`}
                        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                      >
                        <Eye className="h-4 w-4" />
                      </Link>

                      {!isArchiveView && (
                        <>
                          <Link
                            to={`/admin/announcements/${item.id}/edit`}
                            title="Edit announcement"
                            aria-label={`Edit ${item.title}`}
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-blue-700"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>

                          {canPublish && onPublish && (
                            <button
                              type="button"
                              onClick={() => onPublish(item)}
                              title="Publish immediately"
                              aria-label={`Publish ${item.title}`}
                              className="rounded-lg border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700 transition hover:bg-emerald-100"
                            >
                              <Send className="h-4 w-4" />
                            </button>
                          )}

                          {onArchive && (
                            <button
                              type="button"
                              onClick={() => onArchive(item)}
                              title="Archive announcement"
                              aria-label={`Archive ${item.title}`}
                              className="rounded-lg border border-rose-200 bg-rose-50/70 p-1.5 text-rose-700 transition hover:bg-rose-100"
                            >
                              <Archive className="h-4 w-4" />
                            </button>
                          )}
                        </>
                      )}

                      {isArchiveView && onRestore && (
                        <button
                          type="button"
                          onClick={() => onRestore(item)}
                          title="Restore announcement"
                          aria-label={`Restore ${item.title}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-medium text-blue-700 transition hover:bg-blue-100"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Restore
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
