const express = require('express');
const router = express.Router();
const authController = require('../../controllers/user/auth.controller');

// Định nghĩa tuyến đường đăng ký tài khoản mới: POST /api/auth/register
router.post('/register', authController.register);

// Định nghĩa tuyến đường đăng nhập: POST /api/auth/login
router.post('/login', authController.login);

// Định nghĩa tuyến đường xác thực OTP
router.post('/verify-otp', authController.verifyOTP);

// Định nghĩa tuyến đường gửi lại OTP
router.post('/resend-otp', authController.resendVerificationOTP);

// Định nghĩa tuyến đường quên mật khẩu (gửi mã OTP)
router.post('/forgot-password', authController.forgotPassword);

const { verifyToken } = require('../../middlewares/auth.middleware');

// Định nghĩa tuyến đường đặt lại mật khẩu
router.post('/reset-password', authController.resetPassword);

// Định nghĩa tuyến đường đổi mật khẩu (yêu cầu đăng nhập)
router.post('/change-password', verifyToken, authController.changePassword);

module.exports = router;
