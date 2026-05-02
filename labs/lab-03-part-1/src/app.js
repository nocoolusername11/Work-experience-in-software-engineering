const bcrypt = require("bcryptjs");
const express = require("express");
const rateLimit = require("express-rate-limit");

const { requireAuth } = require("./middleware/auth");
const {
  sha256,
  createAccessToken,
  createRefreshToken,
  verifyRefreshToken,
  createVerifyToken,
  verifyEmailToken,
  createResetToken,
  verifyResetToken,
} = require("./utils/tokens");
const { isValidEmail, isValidPassword, isValidRole } = require("./utils/validation");

const config = {
  accessSecret: process.env.ACCESS_TOKEN_SECRET || "access_secret_local",
  refreshSecret: process.env.REFRESH_TOKEN_SECRET || "refresh_secret_local",
  verifySecret: process.env.VERIFY_TOKEN_SECRET || "verify_secret_local",
  resetSecret: process.env.RESET_TOKEN_SECRET || "reset_secret_local",
  bcryptRounds: 10,
};

const app = express();
app.use(express.json());

const users = [];
const refreshTokens = new Map();
const resetTokens = new Map();

let nextUserId = 1;

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Перевищено ліміт логіну: 5 спроб за 15 хвилин" },
});

function toUserPublic(user) {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    status: user.status,
    createdAt: user.createdAt,
    verifiedAt: user.verifiedAt || null,
  };
}

function findUserByEmail(email) {
  return users.find((user) => user.email === email.trim().toLowerCase());
}

function findUserById(id) {
  return users.find((user) => user.id === id);
}

app.post("/auth/register", async (req, res) => {
  const { email, password, role = "viewer" } = req.body;

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Некоректний email" });
  }

  if (!isValidPassword(password)) {
    return res.status(400).json({
      error: "Пароль має містити мінімум 8 символів, 1 велику, 1 малу літеру та 1 цифру",
    });
  }

  if (!isValidRole(role)) {
    return res.status(400).json({ error: "Роль має бути owner/member/viewer" });
  }

  if (findUserByEmail(email)) {
    return res.status(409).json({ error: "Користувач з таким email вже існує" });
  }

  const passwordHash = await bcrypt.hash(password, config.bcryptRounds);

  const user = {
    id: nextUserId,
    email: email.trim().toLowerCase(),
    passwordHash,
    role,
    status: "pending",
    createdAt: new Date().toISOString(),
    verifiedAt: null,
  };

  nextUserId += 1;
  users.push(user);

  const verifyToken = createVerifyToken(user, config);
  console.log(`[VERIFY TOKEN] user=${user.email} token=${verifyToken}`);

  return res.status(201).json({
    message: "Реєстрацію завершено. Перевірте консоль для verify token.",
    user: toUserPublic(user),
  });
});

app.get("/auth/verify", (req, res) => {
  const token = req.query.token;

  if (typeof token !== "string" || token.length < 10) {
    return res.status(400).json({ error: "Некоректний verify token" });
  }

  try {
    const payload = verifyEmailToken(token, config);
    const user = findUserById(Number(payload.sub));

    if (!user) {
      return res.status(404).json({ error: "Користувача не знайдено" });
    }

    user.status = "active";
    user.verifiedAt = new Date().toISOString();

    return res.json({ message: "Акаунт активовано", user: toUserPublic(user) });
  } catch (_error) {
    return res.status(401).json({ error: "Невалідний або протермінований verify token" });
  }
});

app.post("/auth/login", loginLimiter, async (req, res) => {
  const { email, password } = req.body;

  if (!isValidEmail(email) || typeof password !== "string") {
    return res.status(400).json({ error: "Некоректні облікові дані" });
  }

  const user = findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: "Невірний email або пароль" });
  }

  if (user.status !== "active") {
    return res.status(403).json({ error: "Акаунт не активовано" });
  }

  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    return res.status(401).json({ error: "Невірний email або пароль" });
  }

  const accessToken = createAccessToken(user, config);
  const refreshToken = createRefreshToken(user, config);
  const refreshHash = sha256(refreshToken);

  refreshTokens.set(refreshHash, {
    userId: user.id,
    createdAt: Date.now(),
    revoked: false,
  });

  return res.json({
    accessToken,
    refreshToken,
    user: toUserPublic(user),
  });
});

app.post("/auth/refresh", (req, res) => {
  const { refreshToken } = req.body;

  if (typeof refreshToken !== "string") {
    return res.status(400).json({ error: "Потрібно передати refreshToken" });
  }

  try {
    const payload = verifyRefreshToken(refreshToken, config);
    const refreshHash = sha256(refreshToken);
    const tokenInfo = refreshTokens.get(refreshHash);

    if (!tokenInfo || tokenInfo.revoked || tokenInfo.userId !== Number(payload.sub)) {
      return res.status(401).json({ error: "Refresh token невалідний" });
    }

    const user = findUserById(Number(payload.sub));

    if (!user || user.status !== "active") {
      return res.status(403).json({ error: "Акаунт неактивний" });
    }

    const accessToken = createAccessToken(user, config);
    return res.json({ accessToken });
  } catch (_error) {
    return res.status(401).json({ error: "Refresh token невалідний або протермінований" });
  }
});

app.post("/auth/logout", (req, res) => {
  const { refreshToken } = req.body;

  if (typeof refreshToken !== "string") {
    return res.status(400).json({ error: "Потрібно передати refreshToken" });
  }

  const refreshHash = sha256(refreshToken);
  const tokenInfo = refreshTokens.get(refreshHash);

  if (tokenInfo) {
    tokenInfo.revoked = true;
    refreshTokens.set(refreshHash, tokenInfo);
  }

  return res.json({ status: "ok" });
});

app.post("/auth/forgot-password", (req, res) => {
  const { email } = req.body;

  if (!isValidEmail(email)) {
    return res.status(400).json({ error: "Некоректний email" });
  }

  const user = findUserByEmail(email);

  if (user && user.status === "active") {
    const resetToken = createResetToken(user, config);
    const resetHash = sha256(resetToken);

    resetTokens.set(resetHash, {
      userId: user.id,
      createdAt: Date.now(),
      used: false,
    });

    console.log(`[RESET TOKEN] user=${user.email} token=${resetToken}`);
  }

  return res.json({ message: "Якщо email існує, reset token виведено в консоль" });
});

app.post("/auth/reset-password", async (req, res) => {
  const { token, newPassword } = req.body;

  if (typeof token !== "string" || token.length < 10) {
    return res.status(400).json({ error: "Некоректний reset token" });
  }

  if (!isValidPassword(newPassword)) {
    return res.status(400).json({
      error: "Пароль має містити мінімум 8 символів, 1 велику, 1 малу літеру та 1 цифру",
    });
  }

  try {
    const payload = verifyResetToken(token, config);
    const resetHash = sha256(token);
    const resetInfo = resetTokens.get(resetHash);

    if (!resetInfo || resetInfo.used || resetInfo.userId !== Number(payload.sub)) {
      return res.status(401).json({ error: "Reset token невалідний" });
    }

    const user = findUserById(Number(payload.sub));
    if (!user) {
      return res.status(404).json({ error: "Користувача не знайдено" });
    }

    user.passwordHash = await bcrypt.hash(newPassword, config.bcryptRounds);
    resetInfo.used = true;
    resetTokens.set(resetHash, resetInfo);

    // Після reset інвалідуємо всі refresh токени користувача.
    for (const [key, value] of refreshTokens.entries()) {
      if (value.userId === user.id) {
        value.revoked = true;
        refreshTokens.set(key, value);
      }
    }

    return res.json({ message: "Пароль оновлено" });
  } catch (_error) {
    return res.status(401).json({ error: "Reset token невалідний або протермінований" });
  }
});

app.get("/auth/me", requireAuth(config), (req, res) => {
  const user = findUserById(req.auth.userId);

  if (!user) {
    return res.status(404).json({ error: "Користувача не знайдено" });
  }

  return res.json({ user: toUserPublic(user) });
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Внутрішня помилка сервера" });
});

module.exports = {
  app,
  config,
};
