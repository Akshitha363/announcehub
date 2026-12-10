# Testing Report — AnnounceHub (FS-039)

## 1. Test Environment

- **Runtime:** Node.js v24.13.1 (Windows)
- **Backend Test Runner:** Vitest v3.2.7 + Supertest v7.0.0 + `better-sqlite3`
- **Frontend Test Runner:** Vitest v3.2.7 + React Testing Library v16.2.0 + `jsdom`
- **Browser E2E Check:** Headless Google Chrome via `puppeteer-core`

## 2. Automated Test Suites Executed

### A. Backend API & Lifecycle Tests (`server/tests/api.test.js`) — **8/8 Passed**
| Test Case | Outcome |
| :--- | :--- |
| `GET /api/health` returns connected database status | Passed |
| Rejects unauthenticated (`401`) access to create, stats, and archive endpoints | Passed |
| Rejects invalid login credentials (`401`) and returns safe profile on `/api/auth/me` | Passed |
| Rejects empty title, empty description, invalid ISO date, and expiry preceding publish date (`400`) | Passed |
| Full lifecycle: create Draft -> verify public `403` -> update Scheduled -> publish -> verify public `200` -> archive -> restore | Passed |
| Date-based evaluation exposes Scheduled announcement once `publish_date <= now` without silent DB mutation | Passed |
| Returns `404 ANNOUNCEMENT_NOT_FOUND` for nonexistent IDs | Passed |
| Calculates real aggregate counts and recent records on `GET /api/dashboard/stats` | Passed |

### B. SQLite Persistence Integration Test (`server/tests/integration.test.js`) — **1/1 Passed**
- Creates an announcement via `POST /api/announcements`, inspects the SQLite file directly on disk, closes the DB connection and creates a fresh Express app instance (simulating server restart), confirms the record survives, archives the record via `PATCH /api/announcements/:id/archive`, restarts again, and confirms the record remains preserved in `/api/announcements/archived` with `archived_at` populated.

### C. Frontend Component & Workflow Tests (`client/src/tests/`) — **8/8 Passed**
| Test File | Cases Covered | Outcome |
| :--- | :--- | :--- |
| `DashboardPage.test.jsx` | Statistics + recent announcements rendering; empty dashboard state | 2/2 Passed |
| `AnnouncementsPage.test.jsx` | Table listing, search query filtering, archive confirmation dialog, empty search state | 2/2 Passed |
| `AnnouncementForm.test.jsx` | Empty title/description errors, expiry < publish validation, valid submission | 2/2 Passed |
| `ArchivedAnnouncementsPage.test.jsx` | Empty archive state rendering; archive restore confirmation workflow | 2/2 Passed |

### D. Live End-to-End Browser Verification
Executed against live Express (`localhost:5000`) and Vite (`localhost:5173`):
1. Verified Public Portal (`/`), Login (`/login`), Dashboard (`/admin`), Announcements (`/admin/announcements`), Create Form (`/admin/announcements/new`), Archive (`/admin/archived`), and Mobile Responsive layout (`390x844`).
2. Created `"Browser E2E Persistence Test Notice"` through the UI, reloaded the browser page (`page.reload()`), confirmed persistence from SQLite, archived it through the confirmation modal, and confirmed it appeared on `/admin/archived`.
3. Zero uncaught page errors (`pageErrors: []`).

## 3. Verification Commands

```powershell
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test

# Production build check
cd client
npm run build
```
