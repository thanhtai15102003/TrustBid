const express = require('express');
const router = express.Router();
const aiController = require('../../controllers/user/ai.controller');
const { verifyToken } = require('../../middlewares/auth.middleware');
const { uploadMemory } = require('../../middlewares/upload.middleware');

// API: Dùng AI phân tích ảnh và gợi ý thông tin
// Sử dụng uploadMemory.single('image') để lưu tạm ảnh trên RAM, không lưu vào ổ cứng
router.post('/suggest', verifyToken, uploadMemory.single('image'), aiController.suggestAuctionInfo);

module.exports = router;
