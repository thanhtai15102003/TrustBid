const express = require('express');
const router = express.Router();
const authController = require('../../controllers/user/auth.controller');

// Định nghĩa tuyến đường đăng ký tài khoản mới: POST /api/auth/register
router.post('/register', authController.register);

// Định nghĩa tuyến đường đăng nhập: POST /api/auth/login
router.post('/login', authController.login);

module.exports = router;
