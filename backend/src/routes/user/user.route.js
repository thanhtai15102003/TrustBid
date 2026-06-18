const express = require('express');
const router = express.Router();
const userController = require('../../controllers/user/user.controller');
const { verifyToken } = require('../../middlewares/auth.middleware');
const { uploadAvatar } = require('../../middlewares/upload.middleware');

// API upload ảnh đại diện
// Sử dụng uploadAvatar.single vì chỉ tải lên 1 file duy nhất với key là 'anh_dai_dien'
router.post('/avatar', verifyToken, uploadAvatar.single('anh_dai_dien'), userController.updateAvatar);

// API lấy thông tin người dùng hiện tại
router.get('/profile', verifyToken, userController.getProfile);

// API cập nhật thông tin cá nhân
router.put('/profile', verifyToken, userController.updateProfile);

module.exports = router;
