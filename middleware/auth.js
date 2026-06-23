const jwt = require("jsonwebtoken");

// Attaches req.userId if a valid token is present; otherwise responds 401.
// Used on every route that needs to know "who is making this request" —
// saving colleges, posting reviews. We never trust a userId from the
// request body, only from the verified token.
function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "You must be logged in" });
  }

  const token = header.slice("Bearer ".length);

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ error: "Your session has expired. Please log in again." });
  }
}

// Like requireAuth, but doesn't reject the request if there's no token —
// just leaves req.userId undefined. Useful for routes that behave
// differently for logged-in vs anonymous users without requiring login.
function optionalAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return next();
  }

  const token = header.slice("Bearer ".length);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;
  } catch {
    // invalid/expired token on an optional route — just treat as anonymous
  }
  next();
}

module.exports = { requireAuth, optionalAuth };
