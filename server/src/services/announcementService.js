const { getDb } = require('../database/db');
const AppError = require('../utils/AppError');
const { CATEGORIES } = require('../validators/announcementValidator');

function enrichAnnouncement(row, nowDate = new Date()) {
  if (!row) return null;
  const nowMs = nowDate.getTime();
  const pubMs = Date.parse(row.publish_date);
  const expMs = row.expiry_date ? Date.parse(row.expiry_date) : null;

  let effectiveStatus = row.status;
  if (row.status === 'Archived') {
    effectiveStatus = 'Archived';
  } else if (row.status === 'Draft') {
    effectiveStatus = 'Draft';
  } else if (pubMs > nowMs) {
    effectiveStatus = 'Scheduled';
  } else {
    effectiveStatus = 'Published';
  }

  const isExpired = expMs !== null && expMs <= nowMs;
  const isLive = effectiveStatus === 'Published' && !isExpired;

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    status: row.status,
    effective_status: effectiveStatus,
    previous_status: row.previous_status || null,
    publish_date: row.publish_date,
    expiry_date: row.expiry_date || null,
    is_expired: isExpired,
    is_live: isLive,
    created_by: row.created_by || null,
    created_at: row.created_at,
    updated_at: row.updated_at,
    archived_at: row.archived_at || null,
  };
}

function buildSortClause(sort) {
  switch (sort) {
    case 'publish_date_asc':
      return 'publish_date ASC, id ASC';
    case 'created_at_desc':
      return 'created_at DESC, id DESC';
    case 'created_at_asc':
      return 'created_at ASC, id ASC';
    case 'updated_at_desc':
      return 'updated_at DESC, id DESC';
    case 'publish_date_desc':
    default:
      return 'publish_date DESC, id DESC';
  }
}

function listAnnouncements({
  isAdmin = false,
  search = '',
  category = '',
  status = '',
  sort = 'publish_date_desc',
  page = 1,
  limit = 10,
  includeExpired = true,
} = {}) {
  const db = getDb();
  const nowIso = new Date().toISOString();
  const conditions = [];
  const params = {};

  if (!isAdmin) {
    // Public view: strictly live published announcements (published/scheduled whose publish_date arrived, not expired, not archived)
    conditions.push("status IN ('Published', 'Scheduled')");
    conditions.push('publish_date <= @nowIso');
    conditions.push('archived_at IS NULL');
    conditions.push('(expiry_date IS NULL OR expiry_date > @nowIso)');
    params.nowIso = nowIso;
  } else {
    if (status === 'Archived') {
      conditions.push("status = 'Archived'");
    } else if (status === 'Draft') {
      conditions.push("status = 'Draft'");
    } else if (status === 'Scheduled') {
      conditions.push("status IN ('Scheduled', 'Published')");
      conditions.push('publish_date > @nowIso');
      params.nowIso = nowIso;
    } else if (status === 'Published') {
      conditions.push("status IN ('Published', 'Scheduled')");
      conditions.push('publish_date <= @nowIso');
      params.nowIso = nowIso;
      if (!includeExpired) {
        conditions.push('(expiry_date IS NULL OR expiry_date > @nowIso)');
      }
    } else if (status === 'Expired') {
      conditions.push("status != 'Archived'");
      conditions.push('expiry_date IS NOT NULL AND expiry_date <= @nowIso');
      params.nowIso = nowIso;
    } else {
      conditions.push("status != 'Archived'");
      if (!includeExpired) {
        conditions.push('(expiry_date IS NULL OR expiry_date > @nowIso)');
        params.nowIso = nowIso;
      }
    }
  }

  if (category && CATEGORIES.includes(category)) {
    conditions.push('category = @category');
    params.category = category;
  }

  const trimmedSearch = typeof search === 'string' ? search.trim() : '';
  if (trimmedSearch) {
    conditions.push('(lower(title) LIKE @search OR lower(description) LIKE @search)');
    params.search = `%${trimmedSearch.toLowerCase()}%`;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderBy = buildSortClause(sort);

  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const offset = (safePage - 1) * safeLimit;

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS count FROM announcements ${whereClause}`)
    .get(params);
  const total = totalRow ? totalRow.count : 0;

  const rows = db
    .prepare(
      `SELECT * FROM announcements ${whereClause}
       ORDER BY ${orderBy}
       LIMIT @limit OFFSET @offset`
    )
    .all({ ...params, limit: safeLimit, offset });

  const nowDate = new Date(nowIso);
  return {
    items: rows.map((row) => enrichAnnouncement(row, nowDate)),
    meta: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

function listArchivedAnnouncements({
  search = '',
  category = '',
  sort = 'updated_at_desc',
  page = 1,
  limit = 10,
} = {}) {
  const db = getDb();
  const conditions = ["status = 'Archived'"];
  const params = {};

  if (category && CATEGORIES.includes(category)) {
    conditions.push('category = @category');
    params.category = category;
  }

  const trimmedSearch = typeof search === 'string' ? search.trim() : '';
  if (trimmedSearch) {
    conditions.push('(lower(title) LIKE @search OR lower(description) LIKE @search)');
    params.search = `%${trimmedSearch.toLowerCase()}%`;
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;
  const orderBy =
    sort === 'archived_at_asc'
      ? 'archived_at ASC, id ASC'
      : sort === 'publish_date_desc'
        ? 'publish_date DESC, id DESC'
        : 'archived_at DESC, id DESC';

  const safePage = Math.max(1, parseInt(page, 10) || 1);
  const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const offset = (safePage - 1) * safeLimit;

  const totalRow = db
    .prepare(`SELECT COUNT(*) AS count FROM announcements ${whereClause}`)
    .get(params);
  const total = totalRow ? totalRow.count : 0;

  const rows = db
    .prepare(
      `SELECT * FROM announcements ${whereClause}
       ORDER BY ${orderBy}
       LIMIT @limit OFFSET @offset`
    )
    .all({ ...params, limit: safeLimit, offset });

  const nowDate = new Date();
  return {
    items: rows.map((row) => enrichAnnouncement(row, nowDate)),
    meta: {
      total,
      page: safePage,
      limit: safeLimit,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

function parseId(rawId) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError('Invalid announcement ID', 400, 'INVALID_ID');
  }
  return id;
}

function getAnnouncementById(rawId, { isAdmin = false } = {}) {
  const id = parseId(rawId);
  const db = getDb();
  const row = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);

  if (!row) {
    throw new AppError('Announcement not found', 404, 'ANNOUNCEMENT_NOT_FOUND');
  }

  const enriched = enrichAnnouncement(row);
  if (!isAdmin && !enriched.is_live) {
    throw new AppError(
      'This announcement is not publicly available',
      403,
      'FORBIDDEN'
    );
  }

  return enriched;
}

function createAnnouncement(data, userId = null) {
  const db = getDb();
  const now = new Date().toISOString();

  const result = db
    .prepare(
      `INSERT INTO announcements (
        title, description, category, status, previous_status,
        publish_date, expiry_date, created_by, created_at, updated_at, archived_at
      ) VALUES (?, ?, ?, ?, NULL, ?, ?, ?, ?, ?, NULL)`
    )
    .run(
      data.title,
      data.description,
      data.category,
      data.status,
      data.publish_date,
      data.expiry_date,
      userId,
      now,
      now
    );

  const created = db
    .prepare('SELECT * FROM announcements WHERE id = ?')
    .get(result.lastInsertRowid);
  return enrichAnnouncement(created);
}

function updateAnnouncement(rawId, data) {
  const id = parseId(rawId);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);

  if (!existing) {
    throw new AppError('Announcement not found', 404, 'ANNOUNCEMENT_NOT_FOUND');
  }

  if (existing.status === 'Archived') {
    throw new AppError(
      'Archived announcements must be restored before editing',
      400,
      'CANNOT_EDIT_ARCHIVED'
    );
  }

  const now = new Date().toISOString();
  db.prepare(
    `UPDATE announcements
     SET title = ?,
         description = ?,
         category = ?,
         status = ?,
         publish_date = ?,
         expiry_date = ?,
         updated_at = ?
     WHERE id = ?`
  ).run(
    data.title,
    data.description,
    data.category,
    data.status,
    data.publish_date,
    data.expiry_date,
    now,
    id
  );

  const updated = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);
  return enrichAnnouncement(updated);
}

function publishAnnouncement(rawId, options = {}) {
  const id = parseId(rawId);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);

  if (!existing) {
    throw new AppError('Announcement not found', 404, 'ANNOUNCEMENT_NOT_FOUND');
  }

  if (existing.status === 'Archived') {
    throw new AppError(
      'Archived announcements must be restored before publishing',
      400,
      'CANNOT_PUBLISH_ARCHIVED'
    );
  }

  const nowDate = new Date();
  const nowIso = nowDate.toISOString();

  let targetPublishDate = existing.publish_date;
  if (options && options.publish_date) {
    targetPublishDate = options.publish_date;
  } else if (Date.parse(existing.publish_date) > nowDate.getTime()) {
    // Immediate publish overrides future scheduled timestamp to now
    targetPublishDate = nowIso;
  }

  if (Date.parse(targetPublishDate) > nowDate.getTime() + 2 * 60 * 1000) {
    throw new AppError(
      'Cannot publish immediately with a future publication date',
      400,
      'VALIDATION_ERROR',
      [
        {
          field: 'publish_date',
          message: 'Publication date cannot be in the future when publishing immediately',
        },
      ]
    );
  }

  if (
    existing.expiry_date &&
    Date.parse(existing.expiry_date) <= Date.parse(targetPublishDate)
  ) {
    throw new AppError(
      'Cannot publish because expiry date precedes publication date',
      400,
      'VALIDATION_ERROR',
      [
        {
          field: 'expiry_date',
          message: 'Expiry date must be after publication date',
        },
      ]
    );
  }

  db.prepare(
    `UPDATE announcements
     SET status = 'Published',
         publish_date = ?,
         updated_at = ?
     WHERE id = ?`
  ).run(targetPublishDate, nowIso, id);

  const updated = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);
  return enrichAnnouncement(updated);
}

function archiveAnnouncement(rawId) {
  const id = parseId(rawId);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);

  if (!existing) {
    throw new AppError('Announcement not found', 404, 'ANNOUNCEMENT_NOT_FOUND');
  }

  if (existing.status === 'Archived') {
    throw new AppError('Announcement is already archived', 400, 'ALREADY_ARCHIVED');
  }

  const nowIso = new Date().toISOString();
  const previousStatus = existing.status;

  db.prepare(
    `UPDATE announcements
     SET status = 'Archived',
         previous_status = ?,
         archived_at = ?,
         updated_at = ?
     WHERE id = ?`
  ).run(previousStatus, nowIso, nowIso, id);

  const updated = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);
  return enrichAnnouncement(updated);
}

function restoreAnnouncement(rawId) {
  const id = parseId(rawId);
  const db = getDb();
  const existing = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);

  if (!existing) {
    throw new AppError('Announcement not found', 404, 'ANNOUNCEMENT_NOT_FOUND');
  }

  if (existing.status !== 'Archived') {
    throw new AppError('Announcement is not archived', 400, 'NOT_ARCHIVED');
  }

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const pubMs = Date.parse(existing.publish_date);

  let restoredStatus;
  if (existing.previous_status === 'Draft') {
    restoredStatus = 'Draft';
  } else if (pubMs > nowMs) {
    restoredStatus = 'Scheduled';
  } else {
    restoredStatus = 'Published';
  }

  db.prepare(
    `UPDATE announcements
     SET status = ?,
         previous_status = NULL,
         archived_at = NULL,
         updated_at = ?
     WHERE id = ?`
  ).run(restoredStatus, nowIso, id);

  const updated = db.prepare('SELECT * FROM announcements WHERE id = ?').get(id);
  return enrichAnnouncement(updated);
}

function getDashboardStats() {
  const db = getDb();
  const nowDate = new Date();
  const allRows = db.prepare('SELECT * FROM announcements ORDER BY updated_at DESC, id DESC').all();

  const stats = {
    total: allRows.length,
    active: 0,
    published: 0,
    livePublished: 0,
    scheduled: 0,
    draft: 0,
    archived: 0,
    expired: 0,
    byCategory: {},
    recent: [],
  };

  for (const cat of CATEGORIES) {
    stats.byCategory[cat] = 0;
  }

  const enrichedActive = [];
  for (const row of allRows) {
    const item = enrichAnnouncement(row, nowDate);
    if (stats.byCategory[item.category] !== undefined) {
      stats.byCategory[item.category] += 1;
    }

    if (item.effective_status === 'Archived') {
      stats.archived += 1;
    } else {
      stats.active += 1;
      enrichedActive.push(item);

      if (item.effective_status === 'Published') {
        stats.published += 1;
        if (!item.is_expired) {
          stats.livePublished += 1;
        }
      } else if (item.effective_status === 'Scheduled') {
        stats.scheduled += 1;
      } else if (item.effective_status === 'Draft') {
        stats.draft += 1;
      }

      if (item.is_expired) {
        stats.expired += 1;
      }
    }
  }

  stats.recent = enrichedActive.slice(0, 5);
  return stats;
}

module.exports = {
  enrichAnnouncement,
  listAnnouncements,
  listArchivedAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  publishAnnouncement,
  archiveAnnouncement,
  restoreAnnouncement,
  getDashboardStats,
};
