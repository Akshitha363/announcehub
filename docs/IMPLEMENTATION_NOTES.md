# Implementation Notes — AnnounceHub (Creare Mind FS-039)

**Assessment ID:** FS-039  
**Task ID:** TSK-11226-62-52  
**Project Title:** AnnounceHub — Announcement Portal Prototype  
**Assignment Type:** Individual Full-Stack Development Assessment  

---

## 1. Project Overview

**AnnounceHub** is a full-stack announcement management portal built as a standalone prototype for Creare Mind Assessment **FS-039**. It provides a public notice board for viewing active, published announcements and a role-protected administrator console for drafting, scheduling, publishing, editing, archiving, and restoring dated announcements backed by persistent SQLite storage.

## 2. Problem Statement

Organizations frequently rely on ad-hoc emails, static HTML pages, or volatile browser storage to distribute important updates. These fragmented approaches suffer from:
- Lack of structured publication scheduling (future notices leak early or require manual midnight publishing).
- Inability to distinguish between **expired** announcements (naturally past their relevance window) and **archived** announcements (explicitly removed from active circulation while retained for auditability).
- Absence of centralized validation, role-based access control, and persistent storage.

## 3. Objectives

1. Deliver an end-to-end usable web application connecting a modern React UI to a RESTful Express API and SQLite database.
2. Support full announcement lifecycle management (`Draft`, `Scheduled`, `Published`, `Archived`) with accurate date-based publication visibility.
3. Enforce strict input validation and sanitization on both client and server.
4. Restrict administrative mutations using JWT + bcrypt authentication while allowing public users to view only live published announcements.
5. Guarantee persistence across browser reloads and backend restarts without relying on `localStorage` as a database.
6. Provide comprehensive automated tests, technical documentation, and a 12-slide presentation.

## 4. Proposed Solution

AnnounceHub separates concerns into:
- **Public Notice Channel (`/`)**: Unauthenticated visitors see only live published announcements whose `publish_date` has arrived and whose `expiry_date` (if set) has not passed.
- **Administrator Console (`/admin/*`)**: Protected by JWT authentication (`admin` role), offering real-time database metrics, search/filter/sort management tables, validated creation/editing forms, confirmation dialogs for archiving/restoring, and a dedicated Archive view.

## 5. Technology Stack and Justification

| Layer | Technology | Justification |
| :--- | :--- | :--- |
| Frontend UI | React 19 + Vite 6 + JavaScript | Fast HMR, modular component architecture, and clean production bundling. |
| Styling & Icons | Tailwind CSS v4 + Lucide React | Utility-first consistency, responsive breakpoints, and crisp vector iconography. |
| Routing & HTTP | React Router v7 + Axios | Declarative public/protected routing and centralized auth token interceptors. |
| Backend Runtime | Node.js (v24) + Express.js | Lightweight, well-structured REST API routing with centralized middleware. |
| Database | SQLite via `better-sqlite3` | Zero-configuration persistent file storage, synchronous parameterized queries, WAL mode reliability. |
| Validation | Zod (Backend) + Custom Rules (Frontend) | Schema-driven type coercion, field-level error reporting, and shared date invariants. |
| Security | `jsonwebtoken`, `bcryptjs`, `helmet`, `cors` | Stateless signed JWT sessions, salted password hashing, and security headers. |
| Testing | Vitest, Supertest, React Testing Library | Unified fast runner for backend API/SQLite integration tests and frontend component tests. |

## 6. System Architecture

```mermaid
flowchart LR
    U["Public User / Admin Browser"] -->|"HTTP / Vite Proxy"| FE["React + Vite SPA\n(Tailwind CSS, Axios, Router)"]
    FE -->|"REST JSON + Bearer JWT"| MW["Express Middleware\n(Helmet, CORS, Auth, Zod)"]
    MW --> SVC["Service Layer\n(Lifecycle & Date Logic)"]
    SVC -->|"Parameterized SQL"| DB[("SQLite File\nannouncehub.db")]
```

The frontend communicates over JSON REST endpoints (`/api/*`). In development, Vite proxies `/api` to Express on port `5000`; in production or custom hosts, `VITE_API_BASE_URL` configures the API origin.

## 7. Folder Structure

```text
announcehub/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/      # Reusable UI, layout, dashboard, and announcement components
│   │   ├── context/         # AuthContext & ToastContext
│   │   ├── pages/           # Public & Admin page views
│   │   ├── services/        # Axios instance & API wrappers
│   │   ├── tests/           # Vitest + React Testing Library suites
│   │   └── utils/           # ISO date helpers & client-side validation
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                  # Node.js + Express backend
│   ├── src/
│   │   ├── config/          # Environment loader
│   │   ├── controllers/     # HTTP request/response handlers
│   │   ├── database/        # schema.sql, db.js, initDb.js, seed.js
│   │   ├── middleware/      # JWT auth, Zod validation, error handler
│   │   ├── routes/          # Express routers
│   │   ├── services/        # Business logic & SQLite queries
│   │   ├── utils/           # AppError & HTML/control-char sanitizer
│   │   ├── validators/      # Zod request schemas
│   │   ├── app.js           # Express application factory
│   │   └── server.js        # Server bootstrap & graceful shutdown
│   ├── tests/               # Supertest API & SQLite persistence integration tests
│   └── package.json
├── docs/                    # Documentation & captured screenshots
├── presentation/            # FS039 PowerPoint deck & generator script
├── .env.example
├── .gitignore
└── README.md
```

## 8. Database Schema

Defined in `server/src/database/schema.sql` with `PRAGMA foreign_keys = ON` and WAL journaling enabled:

### `users` Table
- `id` (`INTEGER PRIMARY KEY AUTOINCREMENT`)
- `username` (`TEXT NOT NULL UNIQUE`)
- `email` (`TEXT NOT NULL UNIQUE`)
- `password_hash` (`TEXT NOT NULL`) — bcrypt hash (10 salt rounds)
- `full_name` (`TEXT NOT NULL`)
- `role` (`TEXT NOT NULL CHECK(role IN ('admin', 'viewer')) DEFAULT 'admin'`)
- `created_at`, `updated_at` (`TEXT NOT NULL`, ISO 8601 UTC)

### `announcements` Table
- `id` (`INTEGER PRIMARY KEY AUTOINCREMENT`)
- `title` (`TEXT NOT NULL`, length 3–150 trimmed)
- `description` (`TEXT NOT NULL`, length 10–5000 trimmed)
- `category` (`TEXT NOT NULL CHECK(category IN ('General', 'Events', 'Academic', 'Technical', 'Important'))`)
- `status` (`TEXT NOT NULL CHECK(status IN ('Draft', 'Scheduled', 'Published', 'Archived')) DEFAULT 'Draft'`)
- `previous_status` (`TEXT NULL CHECK(previous_status IS NULL OR previous_status IN ('Draft', 'Scheduled', 'Published'))`)
- `publish_date` (`TEXT NOT NULL`, ISO 8601 UTC)
- `expiry_date` (`TEXT NULL`, ISO 8601 UTC)
- `created_by` (`INTEGER NULL REFERENCES users(id) ON DELETE SET NULL`)
- `created_at`, `updated_at` (`TEXT NOT NULL`, ISO 8601 UTC)
- `archived_at` (`TEXT NULL`, ISO 8601 UTC)

**Indexes:**
- `idx_announcements_status`
- `idx_announcements_category`
- `idx_announcements_publish_date`
- `idx_announcements_archived_at`
- `idx_announcements_status_publish_date`

## 9. API Endpoint Descriptions

See [`API_DOCUMENTATION.md`](./API_DOCUMENTATION.md) for full schemas and payload examples. Summary:
- `GET /api/health` — Database connectivity & API readiness check.
- `POST /api/auth/login` — Authenticate administrator and return JWT + safe user profile.
- `GET /api/auth/me` — Retrieve authenticated user profile.
- `GET /api/announcements` — Public users receive live published announcements only; authenticated admins receive filterable/sortable/paginated active records.
- `GET /api/announcements/archived` — Admin-only paginated list of archived records.
- `GET /api/announcements/:id` — Admin sees any record; public users receive 200 only for live published notices (403 otherwise, 404 if absent).
- `POST /api/announcements` — Admin-only create.
- `PUT /api/announcements/:id` — Admin-only update (rejected if archived).
- `PATCH /api/announcements/:id/publish` — Admin-only immediate publish transition.
- `PATCH /api/announcements/:id/archive` — Admin-only soft-archive preserving all record attributes.
- `PATCH /api/announcements/:id/restore` — Admin-only restore from archive.
- `GET /api/dashboard/stats` — Admin-only aggregate statistics computed directly from SQLite.

## 10. Frontend Implementation

- **Context Providers:** `AuthContext` validates any stored session token on mount via `/api/auth/me` without storing announcement data in `localStorage`. `ToastContext` manages non-blocking status feedback.
- **Reusable Components:** `Sidebar`, `Header`, `AdminLayout`, `PublicLayout`, `StatCard`, `SearchFilterBar`, `AnnouncementTable`, `AnnouncementCard`, `AnnouncementForm`, `StatusBadge`, `CategoryBadge`, `ConfirmDialog`, `Pagination`, `EmptyState`, `LoadingSpinner`, and `ProtectedRoute`.
- **Responsive Design:** Desktop fixed sidebar (`lg:w-64`), mobile slide-over drawer, responsive table container, and stacked card layouts.

## 11. Backend Implementation

The backend follows a clean **Controller -> Service -> Database** separation:
- `announcementService.js` houses `enrichAnnouncement()`, SQL query builders with named `@param` bindings, pagination metadata, and dashboard aggregation.
- `app.js` exports `createApp()` independently of `server.js` so Supertest can test the Express stack directly without port conflicts.

## 12. Announcement Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    [*] --> Scheduled: publish_date in future
    [*] --> Published: publish_date <= now
    Draft --> Scheduled: Edit with future date
    Draft --> Published: Publish Now
    Scheduled --> Published: publish_date arrives (evaluated) or Publish Now
    Draft --> Archived: Archive
    Scheduled --> Archived: Archive
    Published --> Archived: Archive
    Archived --> Draft: Restore (if previous_status = Draft)
    Archived --> Scheduled: Restore (if publish_date > now)
    Archived --> Published: Restore (if publish_date <= now)
```

- **Date-Based Visibility Rule:** `enrichAnnouncement()` and SQL filters evaluate `publish_date <= now` explicitly. A `Scheduled` record whose `publish_date` has not arrived is **never** exposed as published to public users; once `publish_date <= now`, it evaluates as `effective_status = 'Published'` without silently mutating stored columns on read.
- **Expiration vs. Archiving:** Expiration is determined dynamically by `expiry_date <= now` (`is_expired = true`). Expired records are excluded from the public portal feed (`is_live = false`) while remaining visible in the admin console with an `Expired` indicator badge until an administrator explicitly archives them (`status = 'Archived'`, `archived_at` timestamped).

## 13. Authentication and Authorization

- Synthetic demo administrator account configured via `.env` (`ADMIN_EMAIL`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_NAME`) and seeded into SQLite using `bcryptjs` (cost factor 10).
- Passwords and `password_hash` are never returned in API responses or logs.
- `requireAuth` verifies Bearer JWT tokens (`401` if missing/invalid), and `requireAdmin` verifies `role === 'admin'` (`403` otherwise).

## 14. Frontend and Backend Validation

Both `client/src/utils/validation.js` and `server/src/validators/announcementValidator.js` (Zod) enforce identical rules:
- `title`: required, trimmed 3–150 characters.
- `description`: required, trimmed 10–5000 characters.
- `category`: strictly one of `General`, `Events`, `Academic`, `Technical`, `Important`.
- `status`: `Draft`, `Scheduled`, or `Published` on create/update.
- `publish_date`: valid ISO 8601 date; `Published` status rejects future dates (>2 min clock-drift tolerance).
- `expiry_date`: optional ISO 8601 date; if supplied, must be strictly greater than `publish_date`.
- Backend `sanitizeText()` strips ASCII control characters and HTML/script tags before persistence.

## 15. Persistence Implementation

SQLite is initialized via `server/src/database/initDb.js` (`npm run db:init`), creating `server/data/announcehub.db` with WAL journaling enabled and seeding 10 synthetic announcements across all categories and lifecycle states. On restart, `server.js` runs `runInit({ seed: true })`, which creates tables if missing (`CREATE TABLE IF NOT EXISTS`) and seeds only if empty, preserving all user-created and archived records across restarts.

## 16. Error Handling

- Operational errors throw `AppError(message, statusCode, code, details)`.
- Centralized `errorHandler` middleware formats all errors consistently:
  ```json
  {
    "success": false,
    "error": {
      "code": "VALIDATION_ERROR",
      "message": "Validation failed",
      "details": [{ "field": "title", "message": "Title is required" }]
    }
  }
  ```
- Malformed JSON (`SyntaxError`), SQLite constraint failures, and unhandled exceptions return sanitized JSON responses without exposing stack traces or internal database paths.

## 17. Testing Strategy

1. **Backend API & Validation Tests (`server/tests/api.test.js`):** Supertest against Express + isolated temp SQLite DB testing health, auth, RBAC (`401`/`403`), Zod validation rejections, full CRUD, date-based scheduled publication evaluation, archiving, restoring, `404` handling, and dashboard stats.
2. **SQLite Persistence Integration Test (`server/tests/integration.test.js`):** Creates a record via HTTP, verifies the row directly in SQLite on disk, closes the database connection and instantiates a fresh Express app (simulating restart), verifies persistence, archives the record, restarts again, and confirms archived preservation.
3. **Frontend Component & Workflow Tests (`client/src/tests/`):** Vitest + React Testing Library testing dashboard metrics & empty state, announcement search/filter/archive confirmation dialog, form field validation, and archive restoration.
4. **Live Headless Browser E2E Verification:** Puppeteer + Chrome executed against running Express + Vite servers to verify public portal, login, dashboard, create -> reload persistence -> archive -> archive listing, and mobile responsiveness.

## 18. Actual Test Results

All automated test suites were executed and passed:
- **Backend (`npm test` in `server/`):** **2 test files passed, 9 tests passed** (`api.test.js`: 8/8, `integration.test.js`: 1/1) in 2.38s.
- **Frontend (`npm test` in `client/`):** **4 test files passed, 8 tests passed** (`DashboardPage.test.jsx`: 2/2, `AnnouncementsPage.test.jsx`: 2/2, `AnnouncementForm.test.jsx`: 2/2, `ArchivedAnnouncementsPage.test.jsx`: 2/2) in 9.09s.
- **Production Build (`npm run build` in `client/`):** Built cleanly in 4.45s (`dist/index.html`, CSS, JS bundle).

## 19. Setup and Execution Instructions

See [`README.md`](../README.md) for step-by-step installation, environment setup, seeding, and run commands.

## 20. Known Limitations

- Single administrator role seeded from environment configuration (no multi-user registration UI, as outside FS-039 scope).
- Descriptions are sanitized plain text rather than rich-text HTML/Markdown to keep XSS attack surface minimal.
- Automated tests use synthetic dates relative to runtime rather than freezing system clock across multi-day spans.

## 21. Future Improvements

- Multi-role RBAC (Editor, Reviewer, Publisher) with audit log table (`announcement_audit_logs`).
- Email/webhook notifications when scheduled announcements go live.
- Markdown formatting preview for rich announcement bodies.
- CSV/JSON export for archived announcements.

## 22. Conclusion

AnnounceHub fulfills every functional, architectural, security, testing, and documentation requirement of **Creare Mind Assessment FS-039**, delivering a clean, production-inspired SaaS interface backed by reliable REST APIs and persistent SQLite storage.
