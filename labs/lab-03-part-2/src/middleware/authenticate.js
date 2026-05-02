const { verifyAccessToken } = require("../tokens");
const { getUserById } = require("../store");

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || "";

  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Потрібен Bearer token" });
  }

  const token = authHeader.slice(7);

  try {
    const payload = verifyAccessToken(token);
    const user = getUserById(Number(payload.sub));

    if (!user) {
      return res.status(401).json({ error: "Користувача не знайдено" });
    }

    req.user = user;
    return next();
  } catch (_error) {
    return res.status(401).json({ error: "Невалідний або протермінований токен" });
  }
}

module.exports = { authenticate };
