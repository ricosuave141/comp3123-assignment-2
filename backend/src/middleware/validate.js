const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');
const { removeUploadedFile } = require('./upload');

module.exports = function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  // If a file was already written by multer, discard it since the request is invalid.
  if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  return next(new ApiError(400, 'Validation failed', errors));
};
