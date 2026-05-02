const jwt = require("jsonwebtoken");

function requireAuth(config) {
  return (req, res, next) => {
    const authHeader = req.headers.authorization || "";

    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Відсутній Bearer token" });
    }

    const token = authHeader.slice(7);

    try {
      const payload = jwt.verify(token, config.accessSecret);
      req.auth = {
        userId: Number(payload.sub),
        email: payload.email,
        role: payload.role,
      };

      return next();
    } catch (_error) {
      return res.status(401).json({ error: "Невалідний або протермінований access token" });
    }
  };
}

module.exports = {
  requireAuth,
};
