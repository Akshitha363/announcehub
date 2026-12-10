const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { getDb } = require('../database/db');
const AppError = require('../utils/AppError');

function formatUser(user) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    fullName: user.full_name,
    role: user.role,
    createdAt: user.created_at,
  };
}

function login(identifier, password) {
  const db = getDb();
  const normalized = identifier.trim().toLowerCase();
  const user = db
    .prepare(
      `SELECT id, username, email, password_hash, full_name, role, created_at
       FROM users
       WHERE lower(email) = ? OR lower(username) = ?`
    )
    .get(normalized, normalized);

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
  }

  const token = jwt.sign(
    {
      sub: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      fullName: user.full_name,
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  return {
    token,
    user: formatUser(user),
  };
}

function getUserById(id) {
  const db = getDb();
  const user = db
    .prepare(
      `SELECT id, username, email, full_name, role, created_at
       FROM users
       WHERE id = ?`
    )
    .get(id);

  if (!user) {
    throw new AppError('User account not found', 404, 'USER_NOT_FOUND');
  }

  return formatUser(user);
}

module.exports = {
  login,
  getUserById,
};
