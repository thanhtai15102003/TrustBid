const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/category.controller');

// API Public: Lấy tất cả danh mục đang hoạt động
router.get('/', categoryController.getAllCategories);

module.exports = router;
