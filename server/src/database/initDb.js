const { getDb, initializeSchema, closeDb } = require('./db');
const { seedDatabase } = require('./seed');

function runInit({ seed = true } = {}) {
  const db = getDb();
  initializeSchema(db);
  if (seed) {
    seedDatabase(db);
  }
  return db;
}

if (require.main === module) {
  try {
    runInit({ seed: true });
    console.log('Database initialized and seeded successfully.');
  } catch (err) {
    console.error('Database initialization failed:', err);
    process.exit(1);
  } finally {
    closeDb();
  }
}

module.exports = { runInit };
