const db = require('../../config/db');

// Lấy danh sách người dùng kèm bộ lọc (Chỉ lấy tài khoản MEMBER)
const getAllUsers = async (req, res) => {
  try {
    const { search, verification, status } = req.query;
    let query = `
      SELECT 
        nd.id, nd.ho_ten, nd.email, nd.anh_dai_dien, nd.trang_thai, nd.ngay_tao,
        kyc.id AS kyc_id, kyc.so_cccd, kyc.anh_cccd_truoc, kyc.anh_cccd_sau, kyc.trang_thai_duyet AS kyc_status, kyc.ly_do_tu_choi
      FROM nguoi_dung nd
      LEFT JOIN (
        SELECT id, ma_nguoi_dung, so_cccd, anh_cccd_truoc, anh_cccd_sau, trang_thai_duyet, ly_do_tu_choi
        FROM xac_minh_kyc
        WHERE id IN (
          SELECT MAX(id) FROM xac_minh_kyc GROUP BY ma_nguoi_dung
        )
      ) kyc ON nd.id = kyc.ma_nguoi_dung
      WHERE nd.vai_tro = "MEMBER"
    `;
    const queryParams = [];

    // Tìm kiếm theo tên, email, hoặc ID
    if (search) {
      query += ' AND (nd.ho_ten LIKE ? OR nd.email LIKE ? OR nd.id = ?)';
      queryParams.push(`%${search}%`, `%${search}%`, search);
    }

    // Lọc theo trạng thái xác thực KYC
    if (verification === 'verified') {
      query += ' AND kyc.trang_thai_duyet = "APPROVED"';
    } else if (verification === 'pending') {
      query += ' AND kyc.trang_thai_duyet = "PENDING"';
    } else if (verification === 'unverified') {
      query += ' AND (kyc.trang_thai_duyet IS NULL OR kyc.trang_thai_duyet = "REJECTED")';
    }

    // Lọc theo trạng thái hoạt động
    if (status === 'active') {
      query += ' AND nd.trang_thai = "ACTIVE"';
    } else if (status === 'locked') {
      query += ' AND nd.trang_thai = "BANNED"';
    }

    query += ' ORDER BY nd.ngay_tao DESC';

    const [users] = await db.query(query, queryParams);

    return res.status(200).json({
      status: 'success',
      data: users
    });
  } catch (error) {
    console.error('Lỗi khi lấy danh sách người dùng:', error);
    return res.status(500).json({ status: 'error', message: 'Đã xảy ra lỗi trên server khi tải danh sách người dùng!' });
  }
};

// Khóa hoặc mở khóa người dùng
const toggleLockUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Kiểm tra xem người dùng có tồn tại không và không phải là admin
    const [users] = await db.query('SELECT id, trang_thai FROM nguoi_dung WHERE id = ? AND vai_tro != "ADMIN"', [id]);
    
    if (users.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy người dùng hoặc bạn không thể thao tác trên Quản trị viên khác!' });
    }

    const user = users[0];
    const newStatus = user.trang_thai === 'ACTIVE' ? 'BANNED' : 'ACTIVE';

    await db.query('UPDATE nguoi_dung SET trang_thai = ? WHERE id = ?', [newStatus, id]);

    return res.status(200).json({
      status: 'success',
      message: newStatus === 'BANNED' ? 'Đã khóa tài khoản thành công!' : 'Đã mở khóa tài khoản thành công!',
      data: { id: user.id, trang_thai: newStatus }
    });
  } catch (error) {
    console.error('Lỗi khi khóa/mở khóa người dùng:', error);
    return res.status(500).json({ status: 'error', message: 'Đã xảy ra lỗi trên server khi thực hiện hành động này!' });
  }
};

// API duyệt KYC
const reviewKYC = async (req, res) => {
  try {
    const { id } = req.params; // id của xac_minh_kyc
    const { status, ly_do_tu_choi } = req.body; // 'APPROVED' hoặc 'REJECTED'

    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ status: 'error', message: 'Trạng thái không hợp lệ!' });
    }

    if (status === 'REJECTED' && !ly_do_tu_choi) {
      return res.status(400).json({ status: 'error', message: 'Vui lòng cung cấp lý do từ chối!' });
    }

    // Lấy thông tin hồ sơ KYC
    const [kycRecords] = await db.query('SELECT ma_nguoi_dung, trang_thai_duyet FROM xac_minh_kyc WHERE id = ?', [id]);
    if (kycRecords.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy hồ sơ KYC!' });
    }
    
    if (kycRecords[0].trang_thai_duyet !== 'PENDING') {
      return res.status(400).json({ status: 'error', message: 'Hồ sơ này đã được xử lý!' });
    }

    // Cập nhật trạng thái
    await db.query(
      'UPDATE xac_minh_kyc SET trang_thai_duyet = ?, ly_do_tu_choi = ?, ngay_duyet = NOW() WHERE id = ?',
      [status, status === 'REJECTED' ? ly_do_tu_choi : null, id]
    );

    return res.status(200).json({
      status: 'success',
      message: status === 'APPROVED' ? 'Đã duyệt hồ sơ KYC thành công!' : 'Đã từ chối hồ sơ KYC!'
    });
  } catch (error) {
    console.error('Lỗi khi duyệt KYC:', error);
    return res.status(500).json({ status: 'error', message: 'Đã xảy ra lỗi trên server!' });
  }
};

module.exports = {
  getAllUsers,
  toggleLockUser,
  reviewKYC
};
