const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 20;

function rateLimit(req, res, next) {
  const now = Date.now();
  const key = req.ip || "unknown";
  const record = attempts.get(key);

  if (!record || now - record.startedAt > WINDOW_MS) {
    attempts.set(key, { count: 1, startedAt: now });
    return next();
  }

  record.count += 1;

  if (record.count > MAX_ATTEMPTS) {
    res.set("Retry-After", Math.ceil((record.startedAt + WINDOW_MS - now) / 1000));
    return res.status(429).json({
      message: "Too many authentication requests. Please try again later.",
    });
  }

  return next();
}

setInterval(() => {
  const cutoff = Date.now() - WINDOW_MS;
  for (const [key, record] of attempts) {
    if (record.startedAt < cutoff) attempts.delete(key);
  }
}, WINDOW_MS).unref();

module.exports = rateLimit;
