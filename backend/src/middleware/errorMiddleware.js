/**
 * server/middleware/errorMiddleware.js
 * Central Express error handler
 */
import { getEnvConfig } from '../config/env.js';

export function errorHandler(err, req, res, next) {
  const { isProd } = getEnvConfig();
  console.error('[SERVER ERROR]', err?.message || err);
  res.status(err?.status || 500).json({
    success: false,
    message: isProd ? 'Internal server error. Please try again later.' : err?.message || 'Server error'
  });
}
