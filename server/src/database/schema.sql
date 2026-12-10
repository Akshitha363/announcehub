PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('admin', 'viewer')) DEFAULT 'admin',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS announcements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL CHECK(length(trim(title)) >= 3 AND length(trim(title)) <= 150),
  description TEXT NOT NULL CHECK(length(trim(description)) >= 10 AND length(trim(description)) <= 5000),
  category TEXT NOT NULL CHECK(category IN ('General', 'Events', 'Academic', 'Technical', 'Important')),
  status TEXT NOT NULL CHECK(status IN ('Draft', 'Scheduled', 'Published', 'Archived')) DEFAULT 'Draft',
  previous_status TEXT NULL CHECK(previous_status IS NULL OR previous_status IN ('Draft', 'Scheduled', 'Published')),
  publish_date TEXT NOT NULL,
  expiry_date TEXT NULL,
  created_by INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  archived_at TEXT NULL
);

CREATE INDEX IF NOT EXISTS idx_announcements_status ON announcements(status);
CREATE INDEX IF NOT EXISTS idx_announcements_category ON announcements(category);
CREATE INDEX IF NOT EXISTS idx_announcements_publish_date ON announcements(publish_date);
CREATE INDEX IF NOT EXISTS idx_announcements_archived_at ON announcements(archived_at);
CREATE INDEX IF NOT EXISTS idx_announcements_status_publish_date ON announcements(status, publish_date);
