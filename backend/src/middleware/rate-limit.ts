/**
 * Rate Limiting Middleware
 *
 * Implements per-endpoint rate limiting to prevent abuse
 * and protect expensive operations.
 */

import rateLimit from 'express-rate-limit';

/**
 * Global rate limiter - 100 requests per minute
 */
export const globalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100,
  message: {
    success: false,
    error: 'Too many requests, please try again later.',
  },
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  skip: (req) => {
    // Skip rate limiting for health checks
    return req.path === '/' || req.path === '/health';
  },
});

/**
 * Chat endpoint limiter - 10 requests per minute
 * (expensive due to Anthropic API calls)
 */
export const chatLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: {
    success: false,
    error: 'Chat rate limit exceeded. Please wait before sending another message.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Rate limit by IP address (IPv6 safe with default handler)
});

/**
 * Search endpoint limiter - 50 requests per minute
 * (IO intensive with document indexing)
 */
export const searchLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 50,
  message: {
    success: false,
    error: 'Search rate limit exceeded. Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Projects endpoint limiter - 100 requests per minute
 */
export const projectsLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100,
  message: {
    success: false,
    error: 'Too many requests to projects endpoint.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
