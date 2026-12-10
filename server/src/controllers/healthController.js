const { getDb } = require('../database/db');

function getHealth(req, res, next) {
  try {
    const db = getDb();
    db.prepare('SELECT 1 AS ok').get();
    return res.status(200).json({
      success: true,
      data: {
        status: 'ok',
        service: 'announcehub-api',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getHealth };
