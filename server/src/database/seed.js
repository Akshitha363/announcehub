const bcrypt = require('bcryptjs');
const env = require('../config/env');
const { getDb, initializeSchema, closeDb } = require('./db');

function hoursFromNow(hours) {
  return new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
}

function daysFromNow(days) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

function getSyntheticAnnouncements(adminId) {
  const now = new Date().toISOString();
  return [
    {
      title: 'Q4 Platform Maintenance & Zero-Downtime Upgrade Window',
      description:
        'Scheduled infrastructure maintenance will take place this Saturday between 02:00 UTC and 04:00 UTC. Core portal read endpoints will remain available via read replicas while administrative write operations may experience brief pauses of under 30 seconds.',
      category: 'Technical',
      status: 'Published',
      previous_status: null,
      publish_date: daysFromNow(-4),
      expiry_date: daysFromNow(14),
      created_by: adminId,
      created_at: daysFromNow(-5),
      updated_at: daysFromNow(-4),
      archived_at: null,
    },
    {
      title: 'Annual Developer Engineering Summit 2027 Registration Open',
      description:
        'Registration is now open for the Annual Engineering & Architecture Summit hosted by Northstar Technical Institute. Sessions cover distributed SQLite patterns, accessible design systems, and automated integration testing.',
      category: 'Events',
      status: 'Published',
      previous_status: null,
      publish_date: daysFromNow(-2),
      expiry_date: daysFromNow(30),
      created_by: adminId,
      created_at: daysFromNow(-3),
      updated_at: daysFromNow(-2),
      archived_at: null,
    },
    {
      title: 'Mandatory Security Awareness Policy Update (v2.4)',
      description:
        'All portal administrators and technical coordinators must review the updated Role-Based Access Control and token rotation guidelines in the internal handbook before the end of the quarter.',
      category: 'Important',
      status: 'Published',
      previous_status: null,
      publish_date: daysFromNow(-1),
      expiry_date: daysFromNow(21),
      created_by: adminId,
      created_at: daysFromNow(-2),
      updated_at: daysFromNow(-1),
      archived_at: null,
    },
    {
      title: 'Spring Semester Research Symposium Call for Papers',
      description:
        'Faculty and graduate researchers are invited to submit abstracts for the upcoming Academic Symposium. Accepted papers will be featured in the digital proceedings archive and presented during the plenary track.',
      category: 'Academic',
      status: 'Published',
      previous_status: null,
      publish_date: hoursFromNow(-12),
      expiry_date: null,
      created_by: adminId,
      created_at: daysFromNow(-1),
      updated_at: hoursFromNow(-12),
      archived_at: null,
    },
    {
      title: 'Updated Campus & Remote Collaboration Hours for Winter Break',
      description:
        'Support desks and administrative offices will operate on adjusted winter hours starting next week. Async support tickets will continue to be triaged daily by the on-call operations rotation.',
      category: 'General',
      status: 'Published',
      previous_status: null,
      publish_date: daysFromNow(-7),
      expiry_date: daysFromNow(10),
      created_by: adminId,
      created_at: daysFromNow(-8),
      updated_at: daysFromNow(-7),
      archived_at: null,
    },
    {
      title: 'Upcoming API v2 Webhook Deprecation Notice',
      description:
        'Legacy webhook signature headers will be phased out in favor of HMAC-SHA256 verification. Please migrate all internal consumers to the updated verification middleware prior to the scheduled cutover date.',
      category: 'Technical',
      status: 'Scheduled',
      previous_status: null,
      publish_date: daysFromNow(3),
      expiry_date: daysFromNow(45),
      created_by: adminId,
      created_at: now,
      updated_at: now,
      archived_at: null,
    },
    {
      title: 'Orientation Workshop for New Portal Coordinators',
      description:
        'A hands-on onboarding workshop covering announcement scheduling, category taxonomy, and archive governance will be held next month. Calendar invites will be distributed automatically.',
      category: 'Events',
      status: 'Scheduled',
      previous_status: null,
      publish_date: daysFromNow(7),
      expiry_date: daysFromNow(20),
      created_by: adminId,
      created_at: now,
      updated_at: now,
      archived_at: null,
    },
    {
      title: 'Draft: Q1 Curriculum Modernization Committee Summary',
      description:
        'Internal draft summarizing proposed laboratory updates, cloud sandbox allocations, and peer-review timelines for the upcoming academic cycle. Pending final sign-off before scheduling.',
      category: 'Academic',
      status: 'Draft',
      previous_status: null,
      publish_date: daysFromNow(5),
      expiry_date: null,
      created_by: adminId,
      created_at: now,
      updated_at: now,
      archived_at: null,
    },
    {
      title: 'Early Bird Lab Equipment Request Window (Expired Notice)',
      description:
        'The early-bird procurement window for specialized testing workstations has now closed. This published record demonstrates how expired announcements remain distinct from archived records.',
      category: 'General',
      status: 'Published',
      previous_status: null,
      publish_date: daysFromNow(-20),
      expiry_date: daysFromNow(-2),
      created_by: adminId,
      created_at: daysFromNow(-21),
      updated_at: daysFromNow(-20),
      archived_at: null,
    },
    {
      title: 'Archived: Legacy Portal Migration Kickoff Briefing',
      description:
        'Summary notes and transition schedule from the completed migration off the legacy static bulletin system into AnnounceHub. Preserved in the archive for audit traceability.',
      category: 'Important',
      status: 'Archived',
      previous_status: 'Published',
      publish_date: daysFromNow(-30),
      expiry_date: daysFromNow(-10),
      created_by: adminId,
      created_at: daysFromNow(-32),
      updated_at: daysFromNow(-9),
      archived_at: daysFromNow(-9),
    },
  ];
}

function seedDatabase(db = getDb()) {
  initializeSchema(db);

  const now = new Date().toISOString();
  const existingAdmin = db
    .prepare('SELECT id FROM users WHERE email = ? OR username = ?')
    .get(env.adminEmail, env.adminUsername);

  let adminId;
  if (!existingAdmin) {
    const passwordHash = bcrypt.hashSync(env.adminPassword, 10);
    const result = db
      .prepare(
        `INSERT INTO users (username, email, password_hash, full_name, role, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'admin', ?, ?)`
      )
      .run(env.adminUsername, env.adminEmail, passwordHash, env.adminName, now, now);
    adminId = result.lastInsertRowid;
  } else {
    adminId = existingAdmin.id;
  }

  const countRow = db.prepare('SELECT COUNT(*) AS count FROM announcements').get();
  if (countRow.count === 0) {
    const insertStmt = db.prepare(`
      INSERT INTO announcements (
        title, description, category, status, previous_status,
        publish_date, expiry_date, created_by, created_at, updated_at, archived_at
      ) VALUES (
        @title, @description, @category, @status, @previous_status,
        @publish_date, @expiry_date, @created_by, @created_at, @updated_at, @archived_at
      )
    `);
    const rows = getSyntheticAnnouncements(adminId);
    const insertMany = db.transaction((items) => {
      for (const item of items) {
        insertStmt.run(item);
      }
    });
    insertMany(rows);
  }

  return { adminId };
}

if (require.main === module) {
  try {
    seedDatabase();
    console.log('Seed data verified/inserted successfully.');
  } catch (err) {
    console.error('Database seeding failed:', err);
    process.exit(1);
  } finally {
    closeDb();
  }
}

module.exports = { seedDatabase, getSyntheticAnnouncements };
