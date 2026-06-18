const db = require('../../config/db');
const fs = require('fs');
const path = require('path');

/**
 * API Cập nhật ảnh đại diện của người dùng
 * Nhận vào: file ảnh (anh_dai_dien)
 */
const updateAvatar = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Kiểm tra xem đã có file gửi lên chưa
    if (!req.file) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Vui lòng chọn một hình ảnh để tải lên!' 
      });
    }

    // Lấy URL ảnh từ Cloudinary
    const avatarPath = req.file.path;

    // Lấy thông tin user hiện tại để kiểm tra ảnh cũ
    const [users] = await db.query('SELECT anh_dai_dien FROM nguoi_dung WHERE id = ?', [userId]);
    const oldAvatar = users[0]?.anh_dai_dien;

    // Cập nhật đường dẫn ảnh mới vào database
    await db.query('UPDATE nguoi_dung SET anh_dai_dien = ? WHERE id = ?', [avatarPath, userId]);

    // Xóa file ảnh cũ khỏi server để tiết kiệm dung lượng (nếu là ảnh upload lên local)
    if (oldAvatar && oldAvatar.startsWith('/uploads/avatars/')) {
      const oldFilePath = path.join(__dirname, '../../../', oldAvatar);
      // Kiểm tra file tồn tại thì xóa
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    }

    return res.status(200).json({
      status: 'success',
      message: 'Cập nhật ảnh đại diện thành công!',
      data: {
        anh_dai_dien: avatarPath
      }
    });

  } catch (error) {
    console.error('🔥 Lỗi khi cập nhật avatar:', error);
    return res.status(500).json({ 
      status: 'error', 
      message: 'Đã xảy ra lỗi trên server khi cập nhật ảnh đại diện!' 
    });
  }
};

/**
 * API Lấy thông tin cá nhân của người dùng
 */
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Không trả về mật khẩu và OTP để bảo mật
    const query = `
      SELECT id, ho_ten, email, so_dien_thoai, dia_chi, anh_dai_dien, vai_tro, trang_thai, da_xac_thuc, 
             DATE_FORMAT(ngay_tao, '%d/%m/%Y') as ngay_tao
      FROM nguoi_dung 
      WHERE id = ?
    `;
    const [users] = await db.query(query, [userId]);
    
    if (users.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy người dùng!' });
    }

    return res.status(200).json({
      status: 'success',
      data: users[0]
    });
  } catch (error) {
    console.error('🔥 Lỗi khi lấy profile:', error);
    return res.status(500).json({ status: 'error', message: 'Lỗi server khi lấy thông tin!' });
  }
};

/**
 * API Cập nhật thông tin cá nhân (Họ tên, SĐT, Địa chỉ)
 */
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { ho_ten, so_dien_thoai, dia_chi } = req.body;

    // Kiểm tra dữ liệu đầu vào cơ bản
    if (!ho_ten || ho_ten.trim() === '') {
      return res.status(400).json({ status: 'error', message: 'Họ và tên không được để trống!' });
    }

    const query = `
      UPDATE nguoi_dung 
      SET ho_ten = ?, so_dien_thoai = ?, dia_chi = ?
      WHERE id = ?
    `;
    
    const [result] = await db.query(query, [ho_ten, so_dien_thoai, dia_chi, userId]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy tài khoản để cập nhật!' });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Cập nhật thông tin cá nhân thành công!'
    });
  } catch (error) {
    console.error('🔥 Lỗi khi cập nhật profile:', error);
    return res.status(500).json({ status: 'error', message: 'Lỗi server khi cập nhật thông tin!' });
  }
};

module.exports = {
  updateAvatar,
  getProfile,
  updateProfile
};
