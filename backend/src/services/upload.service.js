const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');
const { cloudinary, isConfigured } = require('../config/cloudinary');

// Native node helper to convert buffers to streams for Cloudinary
const bufferToStream = (buffer) => {
  const readable = new Readable();
  readable._read = () => {};
  readable.push(buffer);
  readable.push(null);
  return readable;
};

/**
 * Uniform Upload Handler
 * @param {object} file - Express Multer file object
 * @param {string} folder - Destination folder on Cloudinary or local category directory
 * @param {object} req - Express Request object to resolve local URLs
 * @returns {Promise<string>} File access URL
 */
const uploadFile = async (file, folder = 'campus_connect', req = null) => {
  if (!file) return '';

  if (isConfigured) {
    // Cloudinary upload
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: folder,
          resource_type: 'auto', // Detects PDF or images
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary stream upload error:', error);
            reject(error);
          } else {
            resolve(result.secure_url);
          }
        }
      );
      bufferToStream(file.buffer).pipe(uploadStream);
    });
  } else {
    // Local storage fallback
    const uploadDir = path.join(__dirname, '../../public/uploads');
    
    // Ensure upload directory exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const uniqueFilename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    const destPath = path.join(uploadDir, uniqueFilename);

    // Write file buffer to local disk
    fs.writeFileSync(destPath, file.buffer);

    // Resolve URL path
    const host = req ? req.get('host') : 'localhost:8000';
    const protocol = req ? req.protocol : 'http';
    return `${protocol}://${host}/uploads/${uniqueFilename}`;
  }
};

module.exports = {
  uploadFile,
};
