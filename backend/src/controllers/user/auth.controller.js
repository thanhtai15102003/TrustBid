const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../../config/db');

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

    // 4. Chèn thông tin người dùng mới vào Database
    // Cột so_dien_thoai (bắt buộc), anh_dai_dien (không bắt buộc, mặc định null nếu không truyền)
    const insertQuery = `
      INSERT INTO nguoi_dung (email, mat_khau, ho_ten, so_dien_thoai, anh_dai_dien, vai_tro, trang_thai) 
      VALUES (?, ?, ?, ?, ?, 'MEMBER', 'ACTIVE')
    `;
    
    const [result] = await db.query(insertQuery, [
      email, 
      hashedPassword, 
      ho_ten, 
      so_dien_thoai, 
      anh_dai_dien || null
    ]);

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
        trang_thai: 'ACTIVE'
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

module.exports = {
  register,
  login
};

