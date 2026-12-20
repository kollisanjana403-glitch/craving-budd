const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  // Accept token from common locations to be more robust across clients
  const authHeader =
    req.headers.authorization || req.headers["Authorization"] || req.headers["x-access-token"] || req.body?.token || req.query?.token;

  if (!authHeader) {
    return res.status(401).json({ message: "Access denied" });
  }

  // Normalize token: support "Bearer <token>", case-insensitive, and trim stray quotes
  let token = typeof authHeader === "string" ? authHeader : String(authHeader);
  if (/^Bearer\s+/i.test(token)) token = token.replace(/^Bearer\s+/i, "");
  token = token.replace(/^"|"$/g, "").trim();

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET || "cravings_secret_key");
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ message: "Invalid token" });
  }
};

module.exports = authMiddleware;