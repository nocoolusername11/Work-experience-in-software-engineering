const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS || 12);
const MAX_LOGIN_ATTEMPTS = Number(process.env.MAX_LOGIN_ATTEMPTS || 5);
const WINDOW_MS = Number(process.env.LOGIN_WINDOW_MS || 15 * 60 * 1000);

const attemptStore = new Map();

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isStrongPassword(password) {
  return (
    typeof password === 'string' &&
    password.length >= 8 &&
    /[a-z]/.test(password) &&
    /[A-Z]/.test(password) &&
    /\d/.test(password) &&
    /[^A-Za-z0-9]/.test(password)
  );
}

function buildLimiterKey(email, ip) {
  return `${email || 'unknown'}::${ip || 'no-ip'}`;
}

function getLimiterState(key, now = Date.now()) {
  const state = attemptStore.get(key);
  if (!state) {
    return { count: 0, resetAt: now + WINDOW_MS };
  }

  if (state.resetAt <= now) {
    const fresh = { count: 0, resetAt: now + WINDOW_MS };
    attemptStore.set(key, fresh);
    return fresh;
  }

  return state;
}

function markFailedAttempt(key, now = Date.now()) {
  const state = getLimiterState(key, now);
  const updated = { count: state.count + 1, resetAt: state.resetAt };
  attemptStore.set(key, updated);
  return updated;
}

function resetAttempts(key) {
  attemptStore.delete(key);
}

function isRateLimited(key, now = Date.now()) {
  const state = getLimiterState(key, now);
  return state.count >= MAX_LOGIN_ATTEMPTS;
}

async function login(email, password, context = {}) {
  if (!isValidEmail(email) || typeof password !== 'string') {
    return null;
  }

  const limiterKey = buildLimiterKey(email, context.ip);
  if (isRateLimited(limiterKey)) {
    return null;
  }

  const result = await db.query(
    'SELECT id, email, password, role FROM users WHERE email = $1',
    [email.toLowerCase()]
  );

  if (result.rows.length === 0) {
    markFailedAttempt(limiterKey);
    return null;
  }

  const user = result.rows[0];
  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) {
    markFailedAttempt(limiterKey);
    return null;
  }

  resetAttempts(limiterKey);
  return jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

async function register(email, password, name) {
  if (!isValidEmail(email) || !isStrongPassword(password) || typeof name !== 'string' || name.trim().length < 2) {
    return false;
  }

  const normalizedEmail = email.toLowerCase();
  const existing = await db.query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
  if (existing.rows.length > 0) {
    return false;
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  await db.query(
    'INSERT INTO users(email, password, name) VALUES($1, $2, $3)',
    [normalizedEmail, passwordHash, name.trim()]
  );

  return true;
}

function checkAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.slice('Bearer '.length).trim();

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

module.exports = {
  login,
  register,
  checkAuth,
  __private: {
    isValidEmail,
    isStrongPassword,
    buildLimiterKey,
    getLimiterState,
    markFailedAttempt,
    resetAttempts,
    isRateLimited,
  },
};
