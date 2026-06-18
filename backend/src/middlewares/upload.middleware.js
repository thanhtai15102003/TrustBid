const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;
require('dotenv').config();

// Cấu hình Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Kiểm tra định dạng file (chỉ cho phép upload hình ảnh)
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    // Nếu không phải hình ảnh, trả về lỗi
    cb(new Error('Chỉ cho phép tải lên định dạng hình ảnh (jpg, png, jpeg, webp)!'), false);
  }
};

// Hàm tiện ích để tạo middleware upload cho từng folder trên Cloudinary
const createUpload = (folderName) => {
  const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: `trustbid/${folderName}`,
      allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
    },
  });

  return multer({ 
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // Giới hạn 5 MB
  });
};

// Tạo riêng các bộ upload cho từng tính năng
const uploadKYC = createUpload('kyc');
const uploadAvatar = createUpload('avatars');
const uploadAuction = createUpload('auctions');

// Thêm bộ upload xử lý ảnh tạm trên RAM (dành cho AI đọc ảnh mà không cần lưu vào Cloudinary)
const uploadMemory = multer({
  storage: multer.memoryStorage(),
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // Giới hạn 5 MB
});

module.exports = { uploadKYC, uploadAvatar, uploadAuction, uploadMemory };
