const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads');
    // Ensure upload folder exists
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

// File validation
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (file.fieldname === 'thumbnail') {
    // Only allow images for thumbnails
    if (['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) {
      return cb(null, true);
    }
    return cb(new Error('Invalid thumbnail image format. Only JPG, JPEG, PNG, WEBP, and GIF are allowed.'));
  } else {
    // Document uploads: PDF, DOCX, PPT, PPTX, ZIP
    if (['.pdf', '.docx', '.ppt', '.pptx', '.zip'].includes(ext)) {
      return cb(null, true);
    }
    return cb(new Error('Unsupported file format. Only PDF, DOCX, PPT, PPTX, and ZIP are allowed.'));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100 MB max size
  }
});

module.exports = upload;
