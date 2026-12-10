const fs = require('fs');
const os = require('os');
const path = require('path');
const request = require('supertest');
const Database = require('better-sqlite3');

const integrationDbPath = path.join(
  os.tmpdir(),
  `announcehub-integration-${Date.now()}.db`
);
process.env.DATABASE_PATH = integrationDbPath;
process.env.NODE_ENV = 'test';

const { createApp } = require('../src/app');
const { runInit } = require('../src/database/initDb');
const { closeDb } = require('../src/database/db');
const env = require('../src/config/env');

describe('Full-Stack SQLite Persistence & Lifecycle Integration', () => {
  let token;

  beforeAll(async () => {
    runInit({ seed: true });
    const app = createApp();
    const loginRes = await request(app).post('/api/auth/login').send({
      identifier: env.adminEmail,
      password: env.adminPassword,
    });
    token = loginRes.body.data.token;
  });

  afterAll(() => {
    closeDb();
    for (const suffix of ['', '-wal', '-shm']) {
      const target = `${integrationDbPath}${suffix}`;
      if (fs.existsSync(target)) {
        fs.unlinkSync(target);
      }
    }
  });

  it('persists created and archived announcements across backend/database restarts', async () => {
    // 1. Create announcement via API
    const app1 = createApp();
    const createRes = await request(app1)
      .post('/api/announcements')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Persistence Verification Notice',
        description:
          'Verifying that created announcements survive full server and SQLite connection restarts.',
        category: 'Technical',
        status: 'Published',
        publish_date: new Date().toISOString(),
        expiry_date: new Date(Date.now() + 7 * 86400000).toISOString(),
      });

    expect(createRes.status).toBe(201);
    const createdId = createRes.body.data.id;

    // 2. Verify directly in SQLite on disk
    const directDb = new Database(integrationDbPath, { readonly: true });
    const rowInDb = directDb
      .prepare('SELECT * FROM announcements WHERE id = ?')
      .get(createdId);
    directDb.close();
    expect(rowInDb).toBeTruthy();
    expect(rowInDb.title).toBe('Persistence Verification Notice');
    expect(rowInDb.status).toBe('Published');

    // 3. Simulate server restart by closing DB pool and instantiating a fresh Express app
    closeDb();
    const app2 = createApp();

    const afterRestartGet = await request(app2).get(`/api/announcements/${createdId}`);
    expect(afterRestartGet.status).toBe(200);
    expect(afterRestartGet.body.data.title).toBe('Persistence Verification Notice');

    // 4. Archive announcement via API
    const archiveRes = await request(app2)
      .patch(`/api/announcements/${createdId}/archive`)
      .set('Authorization', `Bearer ${token}`);
    expect(archiveRes.status).toBe(200);
    expect(archiveRes.body.data.status).toBe('Archived');

    // 5. Simulate second restart and confirm record remains in archive with original details
    closeDb();
    const app3 = createApp();

    const archivedListRes = await request(app3)
      .get('/api/announcements/archived')
      .set('Authorization', `Bearer ${token}`);
    expect(archivedListRes.status).toBe(200);

    const foundInArchive = archivedListRes.body.data.find((a) => a.id === createdId);
    expect(foundInArchive).toBeTruthy();
    expect(foundInArchive.title).toBe('Persistence Verification Notice');
    expect(foundInArchive.description).toContain('survive full server');
    expect(foundInArchive.archived_at).toBeTruthy();
  });
});
