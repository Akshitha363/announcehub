<div align="center">

# AnnounceHub — Announcement Management Portal

**Creare Mind Full-Stack Development Assessment (FS-039 | TSK-11226-62-52)**

A clean, modern SaaS-grade announcement portal for publishing dated notices, scheduling future updates, and archiving historical records with persistent SQLite storage.

[![Node.js](https://img.shields.io/badge/Node.js-24.x-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/SQLite-better--sqlite3-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

</div>

---

## Overview

**AnnounceHub** is a full-stack web application designed around Linear and Notion-inspired administrative UX. It separates the **Public Notice Board** (which displays only active, live published announcements) from the **JWT-protected Administrator Console** (where authorized administrators draft, schedule, publish, edit, archive, and restore announcements).

## Key Features

- **Real-Time Dashboard:** Live metrics computed directly from SQLite (Total, Published, Scheduled, Archived, Draft, Expired, category breakdown, and recent activity).
- **Date-Driven Publication Lifecycle:**
  - `Draft`: Internal work-in-progress hidden from the public portal.
  - `Scheduled`: Future-dated announcements automatically evaluated against `publish_date` so they never appear publicly before their scheduled time.
  - `Published`: Live announcements visible on the public notice board (excluding expired items).
  - `Archived`: Soft-archived announcements preserved with full metadata and `archived_at` timestamps, separate from expiration, with one-click restore.
- **Full Search, Filtering & Sorting:** Search by title/description, filter by category (`General`, `Events`, `Academic`, `Technical`, `Important`) and status, sort by publish/created date, and paginate cleanly.
- **Dual-Layer Validation & Sanitization:** Client-side field validation paired with backend Zod schemas and input sanitization.
- **Role-Based Access Control:** JWT + bcryptjs administrator authentication protecting all write and archive operations.
- **Polished Empty States & Confirmations:** Dedicated empty states for empty dashboards, zero search results, empty categories, and empty archives, plus confirmation modals before archiving or restoring.

---

## Screenshots

| Public Portal | Admin Dashboard |
| :---: | :---: |
| ![Public Portal](docs/screenshots/01_public_portal.png) | ![Admin Dashboard](docs/screenshots/03_admin_dashboard.png) |

| Announcements Management | Create Announcement |
| :---: | :---: |
| ![Announcements Listing](docs/screenshots/04_admin_announcements.png) | ![Create Announcement](docs/screenshots/05_create_announcement.png) |

| Archived Announcements | Mobile Responsive View |
| :---: | :---: |
| ![Archived Announcements](docs/screenshots/06_archived_announcements.png) | ![Mobile Dashboard](docs/screenshots/07_mobile_dashboard.png) |

> **Adding/Refreshing Screenshots:** Capture screenshots into `docs/screenshots/` after starting both servers, keeping filenames aligned with the references above.

---

## Technology Stack

- **Frontend:** React 19, Vite 6, JavaScript, Tailwind CSS v4, Lucide React, Axios, React Router v7
- **Backend:** Node.js, Express.js, `better-sqlite3`, Zod, `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`
- **Testing:** Vitest, Supertest, React Testing Library, `jsdom`
- **Documentation & Slides:** Markdown, `python-pptx`

---

## Architecture

```text
React + Vite Client  ──(REST JSON + Bearer JWT)──►  Express API + Zod + Auth Middleware  ──(Parameterized SQL)──►  SQLite (announcehub.db)
```

- **Public Channel:** `/` and `/announcements/:id` query unauthenticated endpoints that strictly enforce `publish_date <= now`, `archived_at IS NULL`, and `(expiry_date IS NULL OR expiry_date > now)`.
- **Admin Channel:** `/admin/*` routes authenticate against `POST /api/auth/login` and attach a signed JWT Bearer token via Axios interceptors.

---

## Folder Structure

```text
announcehub/
├── client/
│   ├── src/
│   │   ├── components/      # common/, layout/, announcements/, dashboard/
│   │   ├── context/         # AuthContext.jsx, ToastContext.jsx
│   │   ├── pages/           # 9 public and admin pages
│   │   ├── services/        # api.js, authService.js, announcementService.js
│   │   ├── tests/           # Vitest + RTL component tests
│   │   └── utils/           # dateUtils.js, validation.js
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/          # env.js
│   │   ├── controllers/     # auth, announcement, dashboard, health
│   │   ├── database/        # schema.sql, db.js, initDb.js, seed.js
│   │   ├── middleware/      # authMiddleware.js, validateMiddleware.js, errorHandler.js
│   │   ├── routes/          # Express route definitions
│   │   ├── services/        # Business logic & SQLite queries
│   │   ├── utils/           # AppError.js, sanitize.js
│   │   ├── validators/      # Zod schemas
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/               # api.test.js, integration.test.js
│   └── package.json
├── docs/
│   ├── IMPLEMENTATION_NOTES.md
│   ├── API_DOCUMENTATION.md
│   ├── TESTING_REPORT.md
│   └── screenshots/
├── presentation/
│   ├── FS039_Announcement_Portal_Presentation.pptx
│   └── generate_presentation.py
├── .env.example
├── .gitignore
└── README.md
```

---

## Database Information

- **Engine:** SQLite (`better-sqlite3`, WAL mode, foreign keys enabled)
- **File Location:** `server/data/announcehub.db` (auto-created on `npm run db:init` or server start)
- **Seed Data:** 10 synthetic announcements across all 5 categories (`General`, `Events`, `Academic`, `Technical`, `Important`) and all statuses (`Published`, `Scheduled`, `Draft`, `Archived`, plus 1 expired notice), along with 1 synthetic administrator account.

---

## API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API and SQLite health check |
| `POST` | `/api/auth/login` | Public | Authenticate admin and issue JWT |
| `GET` | `/api/auth/me` | Admin | Get current authenticated user |
| `GET` | `/api/announcements` | Public / Admin | List live published (public) or filtered active (admin) |
| `GET` | `/api/announcements/archived` | Admin | List archived announcements |
| `GET` | `/api/announcements/:id` | Public / Admin | Get announcement details |
| `POST` | `/api/announcements` | Admin | Create new announcement |
| `PUT` | `/api/announcements/:id` | Admin | Update non-archived announcement |
| `PATCH` | `/api/announcements/:id/publish` | Admin | Publish immediately |
| `PATCH` | `/api/announcements/:id/archive` | Admin | Archive announcement (non-destructive) |
| `PATCH` | `/api/announcements/:id/restore` | Admin | Restore archived announcement |
| `GET` | `/api/dashboard/stats` | Admin | Real-time database counts and recent items |

---

## Setup & Installation

### 1. Environment Configuration
Copy `.env.example` into `server/.env` (optional; sensible synthetic defaults exist for local evaluation):
```bash
cp .env.example server/.env
```

### 2. Install Dependencies
```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 3. Initialize & Seed SQLite Database
```bash
cd server
npm run db:init
```

### 4. Run the Application

Open two terminals:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
cd server
npm start
```

**Terminal 2 — Frontend UI (`http://localhost:5173`):**
```bash
cd client
npm run dev
```

---

## Demo Administrator Credentials

These synthetic credentials are configured for local evaluation only:

- **Email:** `admin@announcehub.local`
- **Username:** `admin`
- **Password:** `AnnounceAdmin!2026`

You can also click the **Auto-fill** button on the `/login` page.

---

## Testing Commands

```bash
# Run backend API & SQLite persistence integration tests
cd server
npm test

# Run frontend Vitest + React Testing Library tests
cd client
npm test

# Build frontend for production
cd client
npm run build
```

---

## Example API Requests

```bash
# Health check
curl http://localhost:5000/api/health

# Public published announcements
curl http://localhost:5000/api/announcements

# Admin login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"identifier":"admin@announcehub.local","password":"AnnounceAdmin!2026"}'

# Create announcement (replace <TOKEN> with JWT from login)
curl -X POST http://localhost:5000/api/announcements \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{
    "title": "System Upgrade Complete",
    "description": "All portal services have been upgraded to v2.1 without downtime.",
    "category": "Technical",
    "status": "Published",
    "publish_date": "2026-12-10T10:00:00.000Z"
  }'
```

---

## Known Limitations & Future Enhancements

- **Known Limitations:** Single demo admin role; plain-text sanitized descriptions without Markdown rendering.
- **Future Enhancements:** Multi-role RBAC (Editor/Reviewer/Publisher), audit log history table, Markdown rich preview, automated email/webhook notifications, and CSV archive export.
