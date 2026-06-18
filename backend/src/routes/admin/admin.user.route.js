const express = require('express');
const router = express.Router();
const adminUserController = require('../../controllers/admin/admin.user.controller');
const { verifyAdmin } = require('../../middlewares/auth.middleware');

// Yêu cầu quyền Admin cho toàn bộ các route ở dưới
router.use(verifyAdmin);

// Lấy danh sách người dùng (có hỗ trợ search, filter query params)
router.get('/', adminUserController.getAllUsers);

// Đổi trạng thái khóa / mở khóa
router.patch('/:id/toggle-lock', adminUserController.toggleLockUser);

// Duyệt / Từ chối hồ sơ KYC
router.patch('/kyc/:id/review', adminUserController.reviewKYC);

module.exports = router;
