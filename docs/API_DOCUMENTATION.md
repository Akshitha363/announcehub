# AnnounceHub REST API Documentation

Base URL (Local Development): `http://localhost:5000/api`

## Response Envelope

All responses follow a consistent JSON structure:

**Success:**
```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

**Error:**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable description",
    "details": [{ "field": "fieldName", "message": "Field error" }]
  }
}
```

---

## 1. Health Check

### `GET /api/health`
- **Auth:** Public
- **200 OK:**
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "announcehub-api",
    "database": "connected",
    "timestamp": "2026-12-10T16:15:00.000Z"
  }
}
```

---

## 2. Authentication

### `POST /api/auth/login`
- **Auth:** Public
- **Body:**
```json
{
  "identifier": "admin@announcehub.local",
  "password": "AnnounceAdmin!2026"
}
```
- **200 OK:** Returns `{ token, user }` (never includes `password_hash`).
- **401 Unauthorized:** `INVALID_CREDENTIALS`

### `GET /api/auth/me`
- **Auth:** `Authorization: Bearer <token>`
- **200 OK:** Returns `{ user }`.
- **401 Unauthorized:** `UNAUTHORIZED`

---

## 3. Announcements

### `GET /api/announcements`
- **Auth:** Optional. Unauthenticated requests (or `?scope=public`) return **only** live published announcements (`publish_date <= now`, not archived, not expired). Authenticated admins can filter all active statuses.
- **Query Params:**
  - `search` (string) — case-insensitive match on title/description
  - `category` (`General | Events | Academic | Technical | Important`)
  - `status` (admin only: `Published | Scheduled | Draft | Expired | Archived`)
  - `sort` (`publish_date_desc | publish_date_asc | created_at_desc | created_at_asc`)
  - `page` (default `1`)
  - `limit` (default `10`, max `100`)
- **200 OK:** `{ success: true, data: [...], meta: { total, page, limit, totalPages } }`

### `GET /api/announcements/archived`
- **Auth:** Admin (`Bearer <token>`)
- **Query Params:** `search`, `category`, `sort`, `page`, `limit`
- **200 OK:** Paginated list of archived records.
- **401 Unauthorized:** Missing/invalid token.

### `GET /api/announcements/:id`
- **Auth:** Optional. Public users receive `200 OK` only if `is_live === true`, otherwise `403 FORBIDDEN`. Admins receive any existing record.
- **404 Not Found:** `ANNOUNCEMENT_NOT_FOUND`

### `POST /api/announcements`
- **Auth:** Admin
- **Body:**
```json
{
  "title": "Q4 Maintenance Notice",
  "description": "Scheduled database upgrade between 02:00 and 04:00 UTC.",
  "category": "Technical",
  "status": "Scheduled",
  "publish_date": "2026-12-20T02:00:00.000Z",
  "expiry_date": "2026-12-25T02:00:00.000Z"
}
```
- **201 Created:** Returns created announcement object with computed `effective_status`, `is_expired`, `is_live`.
- **400 Bad Request:** `VALIDATION_ERROR` with field-level `details`.

### `PUT /api/announcements/:id`
- **Auth:** Admin
- **Body:** Same schema as `POST /api/announcements`.
- **200 OK:** Updated announcement.
- **400 Bad Request:** `VALIDATION_ERROR` or `CANNOT_EDIT_ARCHIVED`.
- **404 Not Found:** `ANNOUNCEMENT_NOT_FOUND`.

### `PATCH /api/announcements/:id/publish`
- **Auth:** Admin
- **Body (optional):** `{ "publish_date": "..." }`
- **Behavior:** Transitions `Draft` or `Scheduled` announcement to `Published`. If `publish_date` is currently in the future and no override is supplied, updates `publish_date` to current UTC timestamp so the announcement becomes immediately live.
- **200 OK:** Published announcement.

### `PATCH /api/announcements/:id/archive`
- **Auth:** Admin
- **Behavior:** Preserves all original fields, records `previous_status`, sets `status = 'Archived'`, and timestamps `archived_at`.
- **200 OK:** Archived announcement.

### `PATCH /api/announcements/:id/restore`
- **Auth:** Admin
- **Behavior:** Restores an archived announcement (`status = 'Draft'` if `previous_status` was `Draft`; `'Scheduled'` if `publish_date > now`; otherwise `'Published'`) and clears `archived_at`.
- **200 OK:** Restored announcement.

---

## 4. Dashboard Statistics

### `GET /api/dashboard/stats`
- **Auth:** Admin
- **200 OK:**
```json
{
  "success": true,
  "data": {
    "total": 10,
    "active": 9,
    "published": 6,
    "livePublished": 5,
    "scheduled": 2,
    "draft": 1,
    "archived": 1,
    "expired": 1,
    "byCategory": {
      "General": 2,
      "Events": 2,
      "Academic": 2,
      "Technical": 2,
      "Important": 2
    },
    "recent": []
  }
}
```
