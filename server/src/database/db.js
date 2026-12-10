const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const env = require('../config/env');

let dbInstance = null;

function resolveDbPath(customPath) {
  const target = customPath || process.env.DATABASE_PATH || env.databasePath;
  if (target === ':memory:') return target;
  return path.isAbsolute(target) ? target : path.resolve(__dirname, '../../', target);
}

function getDb(customPath) {
  if (dbInstance) {
    return dbInstance;
  }

  const dbPath = resolveDbPath(customPath);
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  dbInstance = new Database(dbPath);
  dbInstance.pragma('journal_mode = WAL');
  dbInstance.pragma('foreign_keys = ON');
  return dbInstance;
}

function initializeSchema(db = getDb()) {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);
  return db;
}

function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

module.exports = {
  getDb,
  initializeSchema,
  closeDb,
  resolveDbPath,
};
