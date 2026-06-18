const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../../config/db');
const emailService = require('../../services/email.service');

/**
 * API Đăng ký tài khoản mới (Register)
 * Nhận vào: email, mat_khau, ho_ten, so_dien_thoai (bắt buộc) và anh_dai_dien (không bắt buộc)
 */
const register = async (req, res) => {
  try {
    const { email, mat_khau, ho_ten, so_dien_thoai, anh_dai_dien } = req.body;

    // 1. Kiểm tra các dữ liệu đầu vào bắt buộc
    if (!email || !mat_khau || !ho_ten || !so_dien_thoai) {
      return res.status(400).json({
        status: 'error',
        message: 'Vui lòng cung cấp đầy đủ thông tin bắt buộc: email, mật khẩu, họ tên và số điện thoại!'
      });
    }

    // Kiểm tra định dạng email cơ bản
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        status: 'error',
        message: 'Định dạng email không hợp lệ!'
      });
    }

    // Kiểm tra định dạng số điện thoại (từ 10 đến 11 số)
    const phoneRegex = /^[0-9]{10,11}$/;
    if (!phoneRegex.test(so_dien_thoai)) {
      return res.status(400).json({
        status: 'error',
        message: 'Số điện thoại không hợp lệ! Vui lòng nhập từ 10 đến 11 chữ số.'
      });
    }

    // Kiểm tra độ dài mật khẩu
    if (mat_khau.length < 6) {
      return res.status(400).json({
        status: 'error',
        message: 'Mật khẩu phải chứa ít nhất 6 ký tự!'
      });
    }

    // 2. Kiểm tra xem Email, Họ tên hoặc Số điện thoại đã tồn tại chưa
    const selectQuery = 'SELECT email, ho_ten, so_dien_thoai FROM nguoi_dung WHERE email = ? OR ho_ten = ? OR so_dien_thoai = ?';
    const [existingUsers] = await db.query(selectQuery, [email, ho_ten, so_dien_thoai]);

    if (existingUsers.length > 0) {
      // Tìm xem giá trị nào bị trùng thớp để trả về thông báo lỗi chi tiết
      for (const user of existingUsers) {
        if (user.email === email) {
          return res.status(400).json({
            status: 'error',
            message: 'Email này đã được đăng ký trong hệ thống!'
          });
        }
        if (user.ho_ten === ho_ten) {
          return res.status(400).json({
            status: 'error',
            message: 'Họ tên này đã được sử dụng!'
          });
        }
        if (user.so_dien_thoai === so_dien_thoai) {
          return res.status(400).json({
            status: 'error',
            message: 'Số điện thoại này đã được sử dụng!'
          });
        }
      }
    }

    // 3. Mã hóa mật khẩu bằng bcryptjs
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(mat_khau, salt);

    // 4. Tạo mã OTP và thời gian hết hạn (10 phút)
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    // 5. Chèn thông tin người dùng mới vào Database, đặt da_xac_thuc = 0
    const insertQuery = `
      INSERT INTO nguoi_dung (email, mat_khau, ho_ten, so_dien_thoai, anh_dai_dien, vai_tro, trang_thai, da_xac_thuc, xac_thuc_otp, xac_thuc_otp_expires) 
      VALUES (?, ?, ?, ?, ?, 'MEMBER', 'ACTIVE', 0, ?, ?)
    `;
    
    const [result] = await db.query(insertQuery, [
      email, 
      hashedPassword, 
      ho_ten, 
      so_dien_thoai, 
      anh_dai_dien || null,
      otpCode,
      otpExpires
    ]);

    // 6. Gửi email xác thực
    await emailService.sendVerificationEmail(email, otpCode);

    // Trả về kết quả thành công cho Frontend
    return res.status(201).json({
      status: 'success',
      message: 'Đăng ký tài khoản thành công!',
      data: {
        id: result.insertId,
        email,
        ho_ten,
        so_dien_thoai,
        anh_dai_dien: anh_dai_dien || null,
        vai_tro: 'MEMBER',
        trang_thai: 'ACTIVE',
        da_xac_thuc: 0
      }
    });

  } catch (error) {
    console.error('🔥 Lỗi khi đăng ký:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Đã xảy ra lỗi trên server trong quá trình đăng ký!'
    });
  }
};

/**
 * API Đăng nhập tài khoản (Login)
 * Nhận vào: email, mat_khau từ Frontend
 */
const login = async (req, res) => {
  try {
    const { email, mat_khau } = req.body;

    // 1. Kiểm tra đầu vào
    if (!email || !mat_khau) {
      return res.status(400).json({
        status: 'error',
        message: 'Vui lòng cung cấp đầy đủ email và mật khẩu!'
      });
    }

    // 2. Tìm người dùng trong Database theo Email
    const selectQuery = 'SELECT * FROM nguoi_dung WHERE email = ?';
    const [users] = await db.query(selectQuery, [email]);

    if (users.length === 0) {
      return res.status(401).json({
        status: 'error',
        message: 'Email hoặc mật khẩu không chính xác!'
      });
    }

    const user = users[0];

    // 3. Kiểm tra trạng thái tài khoản
    if (user.trang_thai === 'BANNED') {
      return res.status(403).json({
        status: 'error',
        message: 'Tài khoản của bạn đã bị khóa (BANNED). Vui lòng liên hệ Admin!'
      });
    }

    // Kiểm tra xem đã xác thực email chưa
    if (!user.da_xac_thuc) {
      return res.status(403).json({
        status: 'error',
        message: 'Tài khoản chưa được xác thực email. Vui lòng kiểm tra email và nhập mã OTP để xác thực!'
      });
    }

    // 4. So sánh mật khẩu bằng bcryptjs
    const isPasswordMatch = await bcrypt.compare(mat_khau, user.mat_khau);
    if (!isPasswordMatch) {
      return res.status(401).json({
        status: 'error',
        message: 'Email hoặc mật khẩu không chính xác!'
      });
    }

    // 5. Tạo mã JWT Token
    const jwtSecret = process.env.JWT_SECRET || 'trustbid_default_jwt_secret_key_2026';
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        vai_tro: user.vai_tro 
      }, 
      jwtSecret, 
      { expiresIn: '24h' }
    );

    // 6. Trả về kết quả thành công và Token
    return res.status(200).json({
      status: 'success',
      message: 'Đăng nhập thành công!',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          ho_ten: user.ho_ten,
          so_dien_thoai: user.so_dien_thoai,
          anh_dai_dien: user.anh_dai_dien,
          vai_tro: user.vai_tro,
          trang_thai: user.trang_thai
        }
      }
    });

  } catch (error) {
    console.error('🔥 Lỗi khi đăng nhập:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Đã xảy ra lỗi trên server trong quá trình đăng nhập!'
    });
  }
};

/**
 * API Xác thực OTP (Verify Email)
 * Nhận vào: email, otp
 */
const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ status: 'error', message: 'Vui lòng cung cấp email và mã OTP!' });
    }

    const [users] = await db.query('SELECT * FROM nguoi_dung WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy tài khoản!' });
    }

    const user = users[0];

    if (user.da_xac_thuc) {
      return res.status(400).json({ status: 'error', message: 'Tài khoản này đã được xác thực trước đó!' });
    }

    if (user.xac_thuc_otp !== otp) {
      return res.status(400).json({ status: 'error', message: 'Mã OTP không chính xác!' });
    }

    if (new Date() > new Date(user.xac_thuc_otp_expires)) {
      return res.status(400).json({ status: 'error', message: 'Mã OTP đã hết hạn! Vui lòng yêu cầu gửi lại mã mới.' });
    }

    // Cập nhật trạng thái xác thực và xóa OTP
    await db.query(
      'UPDATE nguoi_dung SET da_xac_thuc = 1, xac_thuc_otp = NULL, xac_thuc_otp_expires = NULL WHERE id = ?',
      [user.id]
    );

    return res.status(200).json({
      status: 'success',
      message: 'Xác thực tài khoản thành công! Bạn có thể đăng nhập.'
    });
  } catch (error) {
    console.error('🔥 Lỗi khi xác thực OTP:', error);
    return res.status(500).json({ status: 'error', message: 'Đã xảy ra lỗi khi xác thực!' });
  }
};

/**
 * API Yêu cầu cấp lại mã OTP xác thực
 */
const resendVerificationOTP = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ status: 'error', message: 'Vui lòng cung cấp email!' });
    }

    const [users] = await db.query('SELECT * FROM nguoi_dung WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy tài khoản!' });
    }

    const user = users[0];
    if (user.da_xac_thuc) {
      return res.status(400).json({ status: 'error', message: 'Tài khoản này đã được xác thực trước đó!' });
    }

    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    await db.query(
      'UPDATE nguoi_dung SET xac_thuc_otp = ?, xac_thuc_otp_expires = ? WHERE id = ?',
      [otpCode, otpExpires, user.id]
    );

    await emailService.sendVerificationEmail(email, otpCode);

    return res.status(200).json({
      status: 'success',
      message: 'Mã OTP mới đã được gửi đến email của bạn.'
    });
  } catch (error) {
    console.error('🔥 Lỗi khi gửi lại OTP:', error);
    return res.status(500).json({ status: 'error', message: 'Đã xảy ra lỗi khi gửi lại mã OTP!' });
  }
};

/**
 * API Yêu cầu quên mật khẩu (Forgot Password)
 * Nhận vào: email
 */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ status: 'error', message: 'Vui lòng cung cấp email!' });
    }

    const [users] = await db.query('SELECT * FROM nguoi_dung WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Email này chưa được đăng ký!' });
    }

    const user = users[0];
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    await db.query(
      'UPDATE nguoi_dung SET reset_otp = ?, reset_otp_expires = ? WHERE id = ?',
      [otpCode, otpExpires, user.id]
    );

    await emailService.sendResetPasswordEmail(email, otpCode);

    return res.status(200).json({
      status: 'success',
      message: 'Mã OTP đặt lại mật khẩu đã được gửi đến email của bạn.'
    });
  } catch (error) {
    console.error('🔥 Lỗi khi quên mật khẩu:', error);
    return res.status(500).json({ status: 'error', message: 'Đã xảy ra lỗi trên server!' });
  }
};

/**
 * API Đặt lại mật khẩu (Reset Password)
 * Nhận vào: email, otp, new_password
 */
const resetPassword = async (req, res) => {
  try {
    const { email, otp, new_password } = req.body;
    if (!email || !otp || !new_password) {
      return res.status(400).json({ status: 'error', message: 'Vui lòng cung cấp đủ thông tin!' });
    }

    if (new_password.length < 6) {
      return res.status(400).json({ status: 'error', message: 'Mật khẩu phải chứa ít nhất 6 ký tự!' });
    }

    const [users] = await db.query('SELECT * FROM nguoi_dung WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy tài khoản!' });
    }

    const user = users[0];

    if (user.reset_otp !== otp) {
      return res.status(400).json({ status: 'error', message: 'Mã OTP không chính xác!' });
    }

    if (new Date() > new Date(user.reset_otp_expires)) {
      return res.status(400).json({ status: 'error', message: 'Mã OTP đã hết hạn!' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(new_password, salt);

    await db.query(
      'UPDATE nguoi_dung SET mat_khau = ?, reset_otp = NULL, reset_otp_expires = NULL WHERE id = ?',
      [hashedPassword, user.id]
    );

    return res.status(200).json({
      status: 'success',
      message: 'Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới.'
    });
  } catch (error) {
    console.error('🔥 Lỗi khi đặt lại mật khẩu:', error);
    return res.status(500).json({ status: 'error', message: 'Đã xảy ra lỗi trên server!' });
  }
};

/**
 * API Thay đổi mật khẩu khi đã đăng nhập
 */
const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { mat_khau_cu, mat_khau_moi } = req.body;

    if (!mat_khau_cu || !mat_khau_moi) {
      return res.status(400).json({ status: 'error', message: 'Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới!' });
    }

    if (mat_khau_moi.length < 6) {
      return res.status(400).json({ status: 'error', message: 'Mật khẩu mới phải chứa ít nhất 6 ký tự!' });
    }

    // 1. Lấy mật khẩu cũ từ db
    const [users] = await db.query('SELECT mat_khau FROM nguoi_dung WHERE id = ?', [userId]);
    if (users.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy tài khoản!' });
    }

    // 2. So sánh mật khẩu cũ
    const isValid = await bcrypt.compare(mat_khau_cu, users[0].mat_khau);
    if (!isValid) {
      return res.status(400).json({ status: 'error', message: 'Mật khẩu hiện tại không chính xác!' });
    }

    // 3. Mã hóa và cập nhật mật khẩu mới
    const salt = await bcrypt.genSalt(10);
    const hashedNewPassword = await bcrypt.hash(mat_khau_moi, salt);

    await db.query('UPDATE nguoi_dung SET mat_khau = ? WHERE id = ?', [hashedNewPassword, userId]);

    return res.status(200).json({ status: 'success', message: 'Thay đổi mật khẩu thành công!' });
  } catch (error) {
    console.error('🔥 Lỗi khi đổi mật khẩu:', error);
    return res.status(500).json({ status: 'error', message: 'Lỗi server khi đổi mật khẩu!' });
  }
};

module.exports = {
  register,
  login,
  verifyOTP,
  resendVerificationOTP,
  forgotPassword,
  resetPassword,
  changePassword
};

