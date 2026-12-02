const mongoose = require('mongoose');
const config = require('./config/env');
const logger = require('./utils/logger');
const app = require('./app');

async function start() {
  try {
    await mongoose.connect(config.mongoUri);
    logger.info('Connected to MongoDB');
    app.listen(config.port, () => logger.info(`API listening on port ${config.port}`));
  } catch (err) {
    logger.error('Failed to start server', { error: err.message });
    process.exit(1);
  }
}

start();
