const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const HttpError = require('../utils/HttpError');

const uploadDirectory = path.join(__dirname, '../../uploads/profile');
const extensionsByMimeType = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

fs.mkdirSync(uploadDirectory, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDirectory,
    filename: (_req, file, callback) => {
      const extension = extensionsByMimeType[file.mimetype];
      callback(null, `${crypto.randomUUID()}${extension}`);
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!extensionsByMimeType[file.mimetype]) {
      return callback(new HttpError(400, 'Choose a JPG, PNG, or WebP image'));
    }
    callback(null, true);
  },
}).single('avatar');

module.exports = (req, res, next) => {
  upload(req, res, (error) => {
    if (!error) return next();
    if (error.code === 'LIMIT_FILE_SIZE') {
      return next(new HttpError(400, 'Profile photo must be 2 MB or smaller'));
    }
    next(error);
  });
};
