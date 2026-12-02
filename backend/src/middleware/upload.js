const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const { maxUploadBytes } = require('../config/env');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Only these types; the extension is derived from the MIME type, never from the user's filename.
const ALLOWED = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${ALLOWED[file.mimetype]}`),
});

const multerUpload = multer({
  storage,
  limits: { fileSize: maxUploadBytes, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED[file.mimetype]) {
      return cb(new ApiError(400, 'Profile picture must be a JPEG, PNG or WebP image'));
    }
    return cb(null, true);
  },
}).single('profile_picture');

// Check the real file signature ("magic bytes") so a renamed .exe can't pass as image/png.
function hasImageSignature(filePath, mimetype) {
  const buf = Buffer.alloc(12);
  const fd = fs.openSync(filePath, 'r');
  fs.readSync(fd, buf, 0, 12, 0);
  fs.closeSync(fd);
  if (mimetype === 'image/jpeg') return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mimetype === 'image/png') return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (mimetype === 'image/webp') return buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
  return false;
}

function uploadProfilePicture(req, res, next) {
  multerUpload(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new ApiError(400, `Profile picture must be ${Math.round(maxUploadBytes / 1024 / 1024)} MB or smaller`));
        }
        return next(new ApiError(400, `Upload error: ${err.message}`));
      }
      return next(err);
    }
    if (req.file && !hasImageSignature(req.file.path, req.file.mimetype)) {
      fs.unlink(req.file.path, () => {});
      return next(new ApiError(400, 'File content is not a valid JPEG, PNG or WebP image'));
    }
    return next();
  });
}

// Safely delete a stored picture given its public path (/uploads/<name>). Blocks path traversal.
function removeUploadedFile(publicPath) {
  if (!publicPath || typeof publicPath !== 'string') return;
  const name = path.basename(publicPath);
  const full = path.join(UPLOAD_DIR, name);
  if (path.dirname(full) !== UPLOAD_DIR) return;
  fs.unlink(full, (e) => {
    if (e && e.code !== 'ENOENT') logger.warn('Could not delete upload', { file: name });
  });
}

module.exports = { UPLOAD_DIR, uploadProfilePicture, removeUploadedFile };
