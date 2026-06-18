const express = require('express');
const router = express.Router();
const adminCategoryController = require('../../controllers/admin/admin.category.controller');
const { verifyAdmin } = require('../../middlewares/auth.middleware');

// Áp dụng middleware verifyAdmin để chặn ai không phải admin
router.use(verifyAdmin);

// Lấy danh sách toàn bộ danh mục
router.get('/', adminCategoryController.getAllCategories);

// Thêm một danh mục mới
router.post('/', adminCategoryController.createCategory);

// Sửa tên danh mục (và slug tương ứng)
router.put('/:id', adminCategoryController.updateCategory);

// Bật tắt trạng thái hoạt động (1 -> 0, 0 -> 1)
router.patch('/:id/toggle-status', adminCategoryController.toggleStatus);

module.exports = router;
