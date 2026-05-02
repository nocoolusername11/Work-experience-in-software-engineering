const users = [
  { id: "u-1", email: "organizer@example.com", role: "organizer" },
  { id: "u-2", email: "user@example.com", role: "customer" },
];

const tokenMap = {
  "organizer-token": users[0],
  "user-token": users[1],
};

function authenticateRequired(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Потрібен Bearer token" } });
  }

  const token = authHeader.slice(7);
  const user = tokenMap[token];

  if (!user) {
    return res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Невалідний токен" } });
  }

  req.user = user;
  return next();
}

function organizerOnly(req, res, next) {
  if (!req.user || req.user.role !== "organizer") {
    return res.status(403).json({ error: { code: "FORBIDDEN", message: "Потрібна роль organizer" } });
  }
  return next();
}

module.exports = {
  users,
  authenticateRequired,
  organizerOnly,
};
