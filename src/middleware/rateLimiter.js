const rateLimit = require('express-rate-limit');

/**
 * Global rate limiter — prevents abuse by capping requests per IP.
 * Configurable via env; defaults to 100 requests per 15 minutes.
 */
const rateLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
    error: {
      status: 429,
      message: 'Too many requests. Please try again later.',
    },
  },
});

module.exports = rateLimiter;
