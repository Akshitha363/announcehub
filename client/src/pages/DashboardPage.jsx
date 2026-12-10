import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Megaphone,
  CheckCircle2,
  Clock,
  Archive,
  Plus,
  ArrowRight,
  FileEdit,
  AlertTriangle,
} from 'lucide-react';
import AdminLayout from '../components/layout/AdminLayout';
import StatCard from '../components/dashboard/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import CategoryBadge from '../components/common/CategoryBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import { getDashboardStats } from '../services/announcementService';
import { extractApiError } from '../services/api';
import { formatDateTime } from '../utils/dateUtils';
import { useToast } from '../context/ToastContext';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      const parsed = extractApiError(err, 'Failed to load dashboard metrics.');
      setError(parsed.message);
      toast.error(parsed.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Real-time overview of announcement lifecycle and portal metrics"
    >
      {loading ? (
        <LoadingSpinner label="Loading portal statistics..." />
      ) : error ? (
        <EmptyState
          icon={AlertTriangle}
          title="Unable to load dashboard"
          description={error}
          action={
            <button
              type="button"
              onClick={fetchStats}
              className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
            >
              Retry
            </button>
          }
        />
      ) : stats.total === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="Your dashboard is empty"
          description="No announcements have been created yet. Publish your first announcement to populate statistics and feed the public portal."
          action={
            <Link
              to="/admin/announcements/new"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
            >
              <Plus className="h-4 w-4" />
              Create First Announcement
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Primary Metric Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Announcements"
              value={stats.total}
              subtext={`${stats.draft} draft · ${stats.expired} expired`}
              icon={Megaphone}
              accent="navy"
              onClick={() => navigate('/admin/announcements')}
            />
            <StatCard
              label="Published"
              value={stats.published}
              subtext={`${stats.livePublished} currently live on portal`}
              icon={CheckCircle2}
              accent="emerald"
              onClick={() => navigate('/admin/announcements?status=Published')}
            />
            <StatCard
              label="Scheduled"
              value={stats.scheduled}
              subtext="Awaiting future publication date"
              icon={Clock}
              accent="blue"
              onClick={() => navigate('/admin/announcements?status=Scheduled')}
            />
            <StatCard
              label="Archived"
              value={stats.archived}
              subtext="Preserved for historical reference"
              icon={Archive}
              accent="zinc"
              onClick={() => navigate('/admin/archived')}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Recent Announcements */}
            <div className="rounded-xl border border-slate-200 bg-white shadow-xs lg:col-span-2">
              <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Recent Announcements
                  </h2>
                  <p className="text-xs text-slate-500">
                    Latest updated active announcements in the database
                  </p>
                </div>
                <Link
                  to="/admin/announcements"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
                >
                  View all
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {stats.recent.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500">
                  No active announcements. Check the archive or create a new announcement.
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {stats.recent.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-col justify-between gap-3 px-5 py-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <CategoryBadge category={item.category} />
                          <StatusBadge
                            status={item.effective_status}
                            isExpired={item.is_expired}
                          />
                        </div>
                        <Link
                          to={`/admin/announcements/${item.id}`}
                          className="mt-1.5 block truncate text-sm font-semibold text-slate-900 hover:text-blue-700"
                        >
                          {item.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Publish Date: {formatDateTime(item.publish_date)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Link
                          to={`/admin/announcements/${item.id}`}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Details
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Category Breakdown & Quick Actions */}
            <div className="space-y-6">
              <div className="rounded-xl border border-slate-200 bg-gradient-to-br from-slate-900 to-blue-950 p-5 text-white shadow-xs">
                <h2 className="text-base font-semibold">Quick Actions</h2>
                <p className="mt-1 text-xs text-slate-300">
                  Publish dated announcements or inspect archived records.
                </p>
                <div className="mt-4 flex flex-col gap-2.5">
                  <Link
                    to="/admin/announcements/new"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500"
                  >
                    <Plus className="h-4 w-4" />
                    Create Announcement
                  </Link>
                  <Link
                    to="/admin/announcements?status=Draft"
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-white transition hover:bg-white/15"
                  >
                    <FileEdit className="h-3.5 w-3.5" />
                    Review Drafts ({stats.draft})
                  </Link>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <h2 className="text-sm font-semibold text-slate-900">
                  By Category
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Distribution across all records
                </p>
                <div className="mt-4 space-y-3">
                  {Object.entries(stats.byCategory || {}).map(([category, count]) => {
                    const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                    return (
                      <div key={category}>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">{category}</span>
                          <span className="text-slate-500">{count}</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-600"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
