const express = require('express');
const router = express.Router();
const kycController = require('../../controllers/user/kyc.controller');
const { verifyToken, verifyMember } = require('../../middlewares/auth.middleware');
const { uploadKYC } = require('../../middlewares/upload.middleware');

// API gửi yêu cầu xác minh danh tính (Upload ảnh)
// Sử dụng upload.fields để nhận 2 file ảnh riêng biệt từ frontend
router.post(
  '/submit',
  verifyMember,
  uploadKYC.fields([
    { name: 'anh_cccd_truoc', maxCount: 1 },
    { name: 'anh_cccd_sau', maxCount: 1 }
  ]),
  kycController.submitKYC
);

// API lấy trạng thái yêu cầu KYC hiện tại
router.get('/status', verifyMember, kycController.getKYCStatus);

module.exports = router;
