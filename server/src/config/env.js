const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const env = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  databasePath:
    process.env.DATABASE_PATH ||
    path.resolve(__dirname, '../../data/announcehub.db'),
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  jwtSecret:
    process.env.JWT_SECRET || 'announcehub-dev-jwt-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '8h',
  adminUsername: process.env.ADMIN_USERNAME || 'admin',
  adminEmail: process.env.ADMIN_EMAIL || 'admin@announcehub.local',
  adminPassword: process.env.ADMIN_PASSWORD || 'AnnounceAdmin!2026',
  adminName: process.env.ADMIN_NAME || 'Portal Administrator',
};

module.exports = env;
