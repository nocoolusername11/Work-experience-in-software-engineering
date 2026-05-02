const jwt = require("jsonwebtoken");

const SECRET = process.env.ACCESS_TOKEN_SECRET || "rbac_helpdesk_secret";

function createAccessToken(user) {
  return jwt.sign(
    {
      sub: String(user.id),
      role: user.role,
      email: user.email,
    },
    SECRET,
    { expiresIn: "1h" },
  );
}

function verifyAccessToken(token) {
  return jwt.verify(token, SECRET);
}

module.exports = {
  createAccessToken,
  verifyAccessToken,
};
