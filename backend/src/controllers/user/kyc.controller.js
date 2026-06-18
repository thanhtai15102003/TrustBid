const db = require('../../config/db');

/**
 * API Gửi yêu cầu xác minh danh tính (KYC)
 * Nhận vào: so_cccd (trong body), file ảnh mặt trước (anh_cccd_truoc), file ảnh mặt sau (anh_cccd_sau)
 */
const submitKYC = async (req, res) => {
  try {
    // Lấy id của người dùng đang đăng nhập từ token
    const userId = req.user.id;
    const { so_cccd } = req.body;
    
    // Kiểm tra xem người dùng đã cung cấp đủ số CCCD và 2 file ảnh chưa
    if (!so_cccd || !req.files || !req.files['anh_cccd_truoc'] || !req.files['anh_cccd_sau']) {
      return res.status(400).json({
        status: 'error',
        message: 'Vui lòng cung cấp đầy đủ số CCCD và 2 mặt ảnh CCCD!'
      });
    }

    // Kiểm tra độ dài số CCCD hợp lệ (12 số)
    if (so_cccd.length !== 12 || isNaN(so_cccd)) {
      return res.status(400).json({
        status: 'error',
        message: 'Số CCCD không hợp lệ! Phải bao gồm 12 chữ số.'
      });
    }

    // Lấy url file đã lưu từ Cloudinary thông qua req.file.path
    const anhTruoc = req.files['anh_cccd_truoc'][0].path;
    const anhSau = req.files['anh_cccd_sau'][0].path;

    // Kiểm tra xem người dùng này đã có hồ sơ KYC nào chưa
    const checkQuery = 'SELECT id, trang_thai_duyet FROM xac_minh_kyc WHERE ma_nguoi_dung = ?';
    const [existing] = await db.query(checkQuery, [userId]);
    
    if (existing.length > 0) {
      const kyc = existing[0];
      
      // Nếu đang chờ duyệt thì không cho gửi thêm
      if (kyc.trang_thai_duyet === 'PENDING') {
        return res.status(400).json({
          status: 'error',
          message: 'Bạn đã gửi yêu cầu xác minh trước đó. Vui lòng chờ Admin phê duyệt!'
        });
      }
      
      // Nếu đã bị từ chối (hoặc muốn cập nhật lại), ta UPDATE lại hồ sơ thành PENDING
      const updateQuery = `
        UPDATE xac_minh_kyc 
        SET so_cccd = ?, anh_cccd_truoc = ?, anh_cccd_sau = ?, trang_thai_duyet = 'PENDING', ly_do_tu_choi = NULL, ngay_gui = NOW()
        WHERE ma_nguoi_dung = ?
      `;
      await db.query(updateQuery, [so_cccd, anhTruoc, anhSau, userId]);
      
    } else {
      // Nếu chưa từng gửi KYC, ta INSERT mới
      const insertQuery = `
        INSERT INTO xac_minh_kyc (ma_nguoi_dung, so_cccd, anh_cccd_truoc, anh_cccd_sau, trang_thai_duyet, ngay_gui) 
        VALUES (?, ?, ?, ?, 'PENDING', NOW())
      `;
      await db.query(insertQuery, [userId, so_cccd, anhTruoc, anhSau]);
    }

    return res.status(201).json({
      status: 'success',
      message: 'Đã gửi yêu cầu xác minh danh tính thành công. Xin vui lòng chờ phản hồi!'
    });

  } catch (error) {
    console.error('🔥 Lỗi khi gửi KYC:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Đã xảy ra lỗi trên server khi xử lý yêu cầu xác minh!'
    });
  }
};

/**
 * API Lấy trạng thái KYC mới nhất của người dùng
 * (Dùng để hiển thị lên giao diện Account.jsx xem đang Pending, Approved, hay Rejected)
 */
const getKYCStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Lấy yêu cầu KYC gần nhất của người dùng
    const query = 'SELECT * FROM xac_minh_kyc WHERE ma_nguoi_dung = ? ORDER BY ngay_gui DESC LIMIT 1';
    const [results] = await db.query(query, [userId]);
    
    if (results.length === 0) {
      // Chưa từng gửi KYC
      return res.status(200).json({
        status: 'success',
        data: null
      });
    }

    return res.status(200).json({
      status: 'success',
      data: results[0]
    });
  } catch (error) {
    console.error('🔥 Lỗi khi lấy trạng thái KYC:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Đã xảy ra lỗi trên server khi truy xuất dữ liệu KYC!'
    });
  }
};

module.exports = {
  submitKYC,
  getKYCStatus
};
