const store = new Map(); // ip -> { count, resetAt }
const WINDOW = parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000; // 15 min
const MAX = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 20;

// Cleanup expired entries every 10 minutes
setInterval(() => {
  const now = Date.now();
  for (const [ip, record] of store.entries()) {
    if (now > record.resetAt) store.delete(ip);
  }
}, 600000).unref();

export function loginRateLimiter(req, res, next) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const record = store.get(ip);

  if (!record || now > record.resetAt) {
    store.set(ip, { count: 1, resetAt: now + WINDOW });
    return next();
  }

  if (record.count >= MAX) {
    const retryAfter = Math.ceil((record.resetAt - now) / 1000);
    res.setHeader('Retry-After', retryAfter);
    return res.status(429).json({
      success: false,
      message: 'Too many login attempts. Please try again later.',
      retryAfterSeconds: retryAfter,
    });
  }

  record.count++;
  next();
}

export function getLoginRateLimitStats() {
  return { entries: store.size };
}

export function clearLoginRateLimit(ip) {
  if (ip) store.delete(ip);
  else store.clear();
}