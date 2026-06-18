const express = require('express');
const router = express.Router();
const adminAuctionController = require('../../controllers/admin/admin.auction.controller');
const { verifyToken, verifyAdmin } = require('../../middlewares/auth.middleware');

// GET /api/admin/auctions - Lấy danh sách toàn bộ phiên đấu giá (Yêu cầu quyền Admin)
router.get('/', verifyAdmin, adminAuctionController.getAllAuctions);

// GET /api/admin/auctions/:id/price - Lấy mức giá hiện tại của một phiên
router.get('/:id/price', verifyAdmin, adminAuctionController.getAuctionPrice);

module.exports = router;
