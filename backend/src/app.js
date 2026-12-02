const fs = require('fs');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const config = require('./config/env');
const logger = require('./utils/logger');
const { UPLOAD_DIR } = require('./middleware/upload');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
app.set('trust proxy', 1);

// Allow images in /uploads to be shown by the frontend on a different origin.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

app.use(
  cors({
    origin: (origin, cb) => {
      // Allow non-browser tools (Postman/curl send no Origin) and the configured frontend only.
      if (!origin || config.corsOrigin.includes(origin)) return cb(null, true);
      return cb(null, false);
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '100kb' }));

// HTTP access log to logs/access.log. The default "combined" format does NOT include
// the Authorization header or request bodies, so tokens/passwords are never logged.
const accessLog = fs.createWriteStream(path.join(logger.LOG_DIR, 'access.log'), { flags: 'a' });
app.use(morgan('combined', { stream: accessLog }));
app.use(morgan('dev'));

// Health check
app.get('/health', (_req, res) => {
  const db = mongoose.connection.readyState === 1 ? 'up' : 'down';
  res.status(db === 'up' ? 200 : 503).json({ status: db === 'up' ? 'ok' : 'degraded', db, uptime: process.uptime() });
});

// Profile pictures. No directory listing, never execute anything.
app.use('/uploads', express.static(UPLOAD_DIR, { index: false, dotfiles: 'deny', fallthrough: true }));

// Rate limiting on auth endpoints
const authLimiter = rateLimit({
  windowMs: config.authRateLimitWindowMs,
  limit: config.authRateLimitMax,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({ status: false, message: 'Too many attempts. Please wait a few minutes and try again.' });
  },
});
app.use('/api/v1/user/login', authLimiter);
app.use('/api/v1/user/signup', authLimiter);

app.use('/api/v1/user', require('./routes/userRoutes'));
app.use('/api/v1/emp', require('./routes/employeeRoutes'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
