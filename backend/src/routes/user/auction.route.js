const express = require('express');
const router = express.Router();
const auctionController = require('../../controllers/user/auction.controller');
const { verifyMember } = require('../../middlewares/auth.middleware');
const { uploadAuction } = require('../../middlewares/upload.middleware');

// API: Tạo mới phiên đấu giá
// - verifyToken: Kiểm tra user đã đăng nhập
// - uploadAuction.array('images', 5): Cho phép upload tối đa 5 ảnh sản phẩm với key là 'images'
router.post(
  '/create',
  verifyMember,
  uploadAuction.array('images', 5),
  auctionController.createAuction
);

module.exports = router;
