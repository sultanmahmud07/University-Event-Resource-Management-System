const multer = require('multer');
const APIError = require('../utils/APIError');

// Memory storage keeps files as buffer in req.file.buffer
const storage = multer.memoryStorage();

// File filter to restrict uploads to PDF notes and standard images
const fileFilter = (req, file, cb) => {
  const allowedMimetypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
  
  if (allowedMimetypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new APIError(
        400,
        `Invalid file type '${file.mimetype}'. Only JPG, PNG, WEBP, and PDF documents are allowed.`
      ),
      false
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

module.exports = upload;
