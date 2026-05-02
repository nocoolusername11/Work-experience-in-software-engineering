const jwt = require("jsonwebtoken");
const crypto = require("crypto");

function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function createAccessToken(user, config) {
  return jwt.sign(
    {
      sub: String(user.id),
      email: user.email,
      role: user.role,
    },
    config.accessSecret,
    { expiresIn: "15m" },
  );
}

function createRefreshToken(user, config) {
  return jwt.sign(
    {
      sub: String(user.id),
      type: "refresh",
    },
    config.refreshSecret,
    { expiresIn: "7d" },
  );
}

function verifyRefreshToken(token, config) {
  return jwt.verify(token, config.refreshSecret);
}

function createVerifyToken(user, config) {
  return jwt.sign(
    {
      sub: String(user.id),
      type: "verify",
    },
    config.verifySecret,
    { expiresIn: "24h" },
  );
}

function verifyEmailToken(token, config) {
  return jwt.verify(token, config.verifySecret);
}

function createResetToken(user, config) {
  return jwt.sign(
    {
      sub: String(user.id),
      type: "reset",
    },
    config.resetSecret,
    { expiresIn: "30m" },
  );
}

function verifyResetToken(token, config) {
  return jwt.verify(token, config.resetSecret);
}

module.exports = {
  sha256,
  createAccessToken,
  createRefreshToken,
  verifyRefreshToken,
  createVerifyToken,
  verifyEmailToken,
  createResetToken,
  verifyResetToken,
};
