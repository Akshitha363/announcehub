const env = require('./config/env');
const { createApp } = require('./app');
const { runInit } = require('./database/initDb');
const { closeDb } = require('./database/db');

function startServer() {
  runInit({ seed: true });
  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`AnnounceHub API server listening on http://localhost:${env.port}`);
  });

  const shutdown = () => {
    server.close(() => {
      closeDb();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };
