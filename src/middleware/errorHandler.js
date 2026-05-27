/**
 * Centralised error-handling middleware.
 * Catches all errors forwarded via `next(err)` and returns a consistent
 * JSON envelope so the client never sees raw stack traces in production.
 */
const errorHandler = (err, _req, res, _next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  console.error(`[Error] ${statusCode} — ${message}`);
  if (process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  }

  res.status(statusCode).json({
    success: false,
    message,
    error: {
      status: statusCode,
      message,
    },
  });
};

module.exports = errorHandler;
