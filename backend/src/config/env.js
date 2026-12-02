require('dotenv').config();

const required = ['MONGODB_URI', 'JWT_SECRET', 'CORS_ORIGIN'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  // Do not print values, only names.
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}
if (process.env.CORS_ORIGIN.trim() === '*') {
  console.error('CORS_ORIGIN must be your frontend origin, not "*".');
  process.exit(1);
}

module.exports = {
  port: parseInt(process.env.PORT, 10) || 3000,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  corsOrigin: process.env.CORS_ORIGIN.split(',').map((s) => s.trim()),
  maxUploadBytes: parseInt(process.env.MAX_UPLOAD_BYTES, 10) || 2 * 1024 * 1024,
  authRateLimitMax: parseInt(process.env.AUTH_RATE_LIMIT_MAX, 10) || 10,
  authRateLimitWindowMs: parseInt(process.env.AUTH_RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000,
};
