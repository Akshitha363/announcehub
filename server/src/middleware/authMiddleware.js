const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');

function extractBearerToken(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
    return 'MALFORMED';
  }
  return parts[1];
}

function verifyToken(token) {
  try {
    return jwt.verify(token, env.jwtSecret);
  } catch (err) {
    throw new AppError('Invalid or expired authentication token', 401, 'UNAUTHORIZED');
  }
}

function authenticateOptional(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    req.user = null;
    return next();
  }
  if (token === 'MALFORMED') {
    return next(new AppError('Invalid Authorization header format', 401, 'UNAUTHORIZED'));
  }
  try {
    req.user = verifyToken(token);
    return next();
  } catch (err) {
    return next(err);
  }
}

function requireAuth(req, res, next) {
  const token = extractBearerToken(req);
  if (!token || token === 'MALFORMED') {
    return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
  }
  try {
    req.user = verifyToken(token);
    return next();
  } catch (err) {
    return next(err);
  }
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
  }
  if (req.user.role !== 'admin') {
    return next(new AppError('Administrator privileges required', 403, 'FORBIDDEN'));
  }
  return next();
}

module.exports = {
  authenticateOptional,
  requireAuth,
  requireAdmin,
};
