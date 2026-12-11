const multer = require('multer');
const path = require('path');

// Keep the file in memory
const storage = multer.memoryStorage();

// Only allow image files
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only images are allowed'), false);
  }
};

// Set up Multer with memory storage, file filter and size limit
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, 
    files: 1 
  }
});

// Handle one file upload with the field name profilePic
const uploadProfilePic = (req, res, next) => {
  console.log('Middleware triggered');
  upload.single('profilePic')(req, res, (err) => {
  
    if (err) {
      console.error('Multer Error:', {
        code: err.code,
        message: err.message,
      });
      return res.status(400).json({ 
        success: false,
        message: err.message 
      });
    }

    console.log('Multer Success - File:', {
      originalname: req.file?.originalname,
      mimetype: req.file?.mimetype,
      size: req.file?.size,
    });
    next();
  });
};

module.exports = { uploadProfilePic };
