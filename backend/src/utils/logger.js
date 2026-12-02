// Minimal local file + console logger. Never log passwords, secrets or tokens.
const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, '..', '..', 'logs');
fs.mkdirSync(LOG_DIR, { recursive: true });
const appLog = fs.createWriteStream(path.join(LOG_DIR, 'app.log'), { flags: 'a' });

function write(level, msg, meta) {
  const line = JSON.stringify({ time: new Date().toISOString(), level, msg, ...(meta || {}) });
  appLog.write(line + '\n');
  if (level === 'error') console.error(line);
  else console.log(line);
}

module.exports = {
  LOG_DIR,
  info: (msg, meta) => write('info', msg, meta),
  warn: (msg, meta) => write('warn', msg, meta),
  error: (msg, meta) => write('error', msg, meta),
};
