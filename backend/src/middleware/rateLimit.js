const { rateLimit } = require('express-rate-limit');

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const limiter = (limit, message, options) =>
  rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit,
    message: { message },
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    ...options,
  });

// Generous, because a whole college or office can share one address
const apiLimiter = limiter(1000, 'Too many requests. Please try again in a few minutes.');

// Only failures count, so this stops password guessing without affecting normal logins
const loginLimiter = limiter(20, 'Too many failed attempts. Please try again in 15 minutes.', {
  skipSuccessfulRequests: true,
});

const signupLimiter = limiter(30, 'Too many new accounts from this network. Please try again in 15 minutes.');

module.exports = { apiLimiter, loginLimiter, signupLimiter };
