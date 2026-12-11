/**
 * server/middleware/rateLimiter.js
 * Lightweight IP rate limiting middleware
 */

export const rateLimitStore = new Map();

export function rateLimiter(limit, windowMs, message) {
  return (req, res, next) => {
    const forwarded = req.headers['x-forwarded-for'];
    const ip = (forwarded ? forwarded.split(',')[0].trim() : req.socket.remoteAddress) || 'unknown-ip';
    const now = Date.now();
    const timestamps = rateLimitStore.get(ip) || [];

    const recent = timestamps.filter((t) => now - t < windowMs);

    if (recent.length >= limit) {
      return res.status(429).json({
        success: false,
        message: message || 'Too many requests. Please try again later.'
      });
    }

    recent.push(now);
    rateLimitStore.set(ip, recent);
    next();
  };
}

setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of rateLimitStore.entries()) {
    const valid = timestamps.filter((t) => now - t < 3600000);
    if (valid.length === 0) {
      rateLimitStore.delete(ip);
    } else {
      rateLimitStore.set(ip, valid);
    }
  }
}, 600000).unref();
