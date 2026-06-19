const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directories exist
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Set up storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename to avoid overwrites
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

// File validation filter
const fileFilter = (req, file, cb) => {
  const filetypes = {
    images: /jpeg|jpg|png|webp/,
    documents: /pdf/
  };

  const extname = path.extname(file.originalname).toLowerCase();
  const mimetype = file.mimetype.toLowerCase();

  if (file.fieldname === 'images') {
    const isImage = filetypes.images.test(extname) && mimetype.startsWith('image/');
    if (isImage) {
      return cb(null, true);
    }
    return cb(new Error('Only image files (JPEG, JPG, PNG, WEBP) are allowed for images field!'), false);
  }

  if (file.fieldname === 'documents') {
    const isPdf = filetypes.documents.test(extname) && mimetype === 'application/pdf';
    if (isPdf) {
      return cb(null, true);
    }
    return cb(new Error('Only PDF documents are allowed for documents field!'), false);
  }

  cb(new Error('Unexpected field upload!'), false);
};

// Configure Multer limits and configurations
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // Limit file size to 5MB per file
  }
});

// Middleware to parse multiple upload fields
const uploadComplaintAttachments = upload.fields([
  { name: 'images', maxCount: 5 },     // Allow up to 5 images
  { name: 'documents', maxCount: 3 }   // Allow up to 3 PDFs
]);

module.exports = {
  uploadComplaintAttachments
};
