const fs = require('fs');
const os = require('os');
const path = require('path');
const request = require('supertest');

const testDbPath = path.join(os.tmpdir(), `announcehub-api-test-${Date.now()}.db`);
process.env.DATABASE_PATH = testDbPath;
process.env.NODE_ENV = 'test';

const { createApp } = require('../src/app');
const { runInit } = require('../src/database/initDb');
const { getDb, closeDb } = require('../src/database/db');
const env = require('../src/config/env');

describe('AnnounceHub REST API Tests', () => {
  let app;
  let adminToken;

  beforeAll(async () => {
    runInit({ seed: true });
    app = createApp();

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        identifier: env.adminEmail,
        password: env.adminPassword,
      });

    expect(loginRes.status).toBe(200);
    adminToken = loginRes.body.data.token;
  });

  afterAll(() => {
    closeDb();
    for (const suffix of ['', '-wal', '-shm']) {
      const target = `${testDbPath}${suffix}`;
      if (fs.existsSync(target)) {
        fs.unlinkSync(target);
      }
    }
  });

  it('GET /api/health returns connected database status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.database).toBe('connected');
  });

  it('rejects unauthenticated access to protected admin endpoints', async () => {
    const createRes = await request(app).post('/api/announcements').send({
      title: 'Unauthorized Attempt',
      description: 'Should fail without an administrator token.',
      category: 'General',
      status: 'Draft',
      publish_date: new Date().toISOString(),
    });
    expect(createRes.status).toBe(401);

    const statsRes = await request(app).get('/api/dashboard/stats');
    expect(statsRes.status).toBe(401);

    const archivedRes = await request(app).get('/api/announcements/archived');
    expect(archivedRes.status).toBe(401);
  });

  it('rejects invalid login credentials and returns profile for valid token', async () => {
    const badLogin = await request(app).post('/api/auth/login').send({
      identifier: env.adminEmail,
      password: 'WrongPassword123',
    });
    expect(badLogin.status).toBe(401);

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user.email).toBe(env.adminEmail);
    expect(meRes.body.data.user.password_hash).toBeUndefined();
  });

  it('rejects empty title, empty description, invalid dates, and expiry preceding publish date', async () => {
    const emptyTitleRes = await request(app)
      .post('/api/announcements')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: '   ',
        description: 'Valid description content for testing.',
        category: 'General',
        status: 'Draft',
        publish_date: new Date().toISOString(),
      });
    expect(emptyTitleRes.status).toBe(400);
    expect(emptyTitleRes.body.error.details.some((d) => d.field === 'title')).toBe(true);

    const emptyDescRes = await request(app)
      .post('/api/announcements')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Valid Title',
        description: '',
        category: 'General',
        status: 'Draft',
        publish_date: new Date().toISOString(),
      });
    expect(emptyDescRes.status).toBe(400);
    expect(emptyDescRes.body.error.details.some((d) => d.field === 'description')).toBe(true);

    const invalidDateRes = await request(app)
      .post('/api/announcements')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Invalid Date Test',
        description: 'Description long enough to pass validation.',
        category: 'Technical',
        status: 'Draft',
        publish_date: 'not-a-real-date',
      });
    expect(invalidDateRes.status).toBe(400);
    expect(invalidDateRes.body.error.details.some((d) => d.field === 'publish_date')).toBe(true);

    const pubDate = new Date(Date.now() + 86400000).toISOString();
    const earlierExpiry = new Date(Date.now() - 86400000).toISOString();
    const badExpiryRes = await request(app)
      .post('/api/announcements')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Expiry Before Publish',
        description: 'Testing expiry date earlier than publish date.',
        category: 'Events',
        status: 'Scheduled',
        publish_date: pubDate,
        expiry_date: earlierExpiry,
      });
    expect(badExpiryRes.status).toBe(400);
    expect(badExpiryRes.body.error.details.some((d) => d.field === 'expiry_date')).toBe(true);
  });

  it('creates, retrieves, updates, publishes, archives, and restores an announcement', async () => {
    const futurePub = new Date(Date.now() + 3 * 86400000).toISOString();
    const futureExp = new Date(Date.now() + 10 * 86400000).toISOString();

    // Create Draft
    const createRes = await request(app)
      .post('/api/announcements')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Quarterly Security Audit Briefing',
        description: 'Detailed briefing on upcoming infrastructure review.',
        category: 'Important',
        status: 'Draft',
        publish_date: futurePub,
        expiry_date: futureExp,
      });

    expect(createRes.status).toBe(201);
    const created = createRes.body.data;
    expect(created.status).toBe('Draft');
    expect(created.effective_status).toBe('Draft');

    // Public users must NOT see Draft announcements
    const publicCheckDraft = await request(app).get(`/api/announcements/${created.id}`);
    expect(publicCheckDraft.status).toBe(403);

    // Update to Scheduled
    const updateRes = await request(app)
      .put(`/api/announcements/${created.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Quarterly Security Audit Briefing (Updated)',
        description: 'Updated briefing details for all engineering coordinators.',
        category: 'Technical',
        status: 'Scheduled',
        publish_date: futurePub,
        expiry_date: futureExp,
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.title).toContain('(Updated)');
    expect(updateRes.body.data.effective_status).toBe('Scheduled');

    // Public users must NOT see future Scheduled announcements
    const publicCheckScheduled = await request(app).get(`/api/announcements/${created.id}`);
    expect(publicCheckScheduled.status).toBe(403);

    // Publish immediately
    const publishRes = await request(app)
      .patch(`/api/announcements/${created.id}/publish`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({});

    expect(publishRes.status).toBe(200);
    expect(publishRes.body.data.status).toBe('Published');
    expect(publishRes.body.data.is_live).toBe(true);

    // Public user CAN now view the published announcement
    const publicCheckLive = await request(app).get(`/api/announcements/${created.id}`);
    expect(publicCheckLive.status).toBe(200);
    expect(publicCheckLive.body.data.title).toContain('(Updated)');

    // Archive announcement
    const archiveRes = await request(app)
      .patch(`/api/announcements/${created.id}/archive`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(archiveRes.status).toBe(200);
    expect(archiveRes.body.data.status).toBe('Archived');
    expect(archiveRes.body.data.archived_at).toBeTruthy();
    expect(archiveRes.body.data.title).toContain('(Updated)');

    // Archived endpoint includes it
    const archivedList = await request(app)
      .get('/api/announcements/archived')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(archivedList.status).toBe(200);
    expect(archivedList.body.data.some((a) => a.id === created.id)).toBe(true);

    // Restore announcement
    const restoreRes = await request(app)
      .patch(`/api/announcements/${created.id}/restore`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(restoreRes.status).toBe(200);
    expect(restoreRes.body.data.status).toBe('Published');
    expect(restoreRes.body.data.archived_at).toBeNull();
  });

  it('evaluates scheduled announcements via date-based logic without silent mutation', async () => {
    const db = getDb();
    const pastIso = new Date(Date.now() - 3600000).toISOString();
    const nowIso = new Date().toISOString();

    const insertRes = db
      .prepare(
        `INSERT INTO announcements (
          title, description, category, status, previous_status,
          publish_date, expiry_date, created_by, created_at, updated_at, archived_at
        ) VALUES (?, ?, 'General', 'Scheduled', NULL, ?, NULL, 1, ?, ?, NULL)`
      )
      .run(
        'Scheduled Date Arrived Notice',
        'A scheduled announcement whose publication timestamp is now in the past.',
        pastIso,
        pastIso,
        nowIso
      );

    const id = insertRes.lastInsertRowid;
    const publicRes = await request(app).get(`/api/announcements/${id}`);
    expect(publicRes.status).toBe(200);
    expect(publicRes.body.data.effective_status).toBe('Published');
    expect(publicRes.body.data.is_live).toBe(true);
  });

  it('returns 404 for nonexistent announcement IDs', async () => {
    const res = await request(app)
      .get('/api/announcements/999999')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('ANNOUNCEMENT_NOT_FOUND');
  });

  it('returns real database statistics on GET /api/dashboard/stats', async () => {
    const res = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    const stats = res.body.data;
    expect(stats.total).toBeGreaterThanOrEqual(10);
    expect(stats.archived).toBeGreaterThanOrEqual(1);
    expect(Array.isArray(stats.recent)).toBe(true);
  });
});
