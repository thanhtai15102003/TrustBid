const pool = require('../../config/db');

/**
 * API: Lấy danh sách toàn bộ phiên đấu giá cho màn hình Quản lý của Admin
 * Method: GET /api/admin/auctions
 * Phân quyền: Cần có token hợp lệ và vai_tro = 'ADMIN'
 */
exports.getAllAuctions = async (req, res) => {
  try {
    // Câu truy vấn lấy dữ liệu từ 3 bảng:
    // - phien_dau_gia: chứa thông tin chính của phiên
    // - nguoi_dung: chứa tên người đăng và email
    // - anh_san_pham: lấy 1 hình ảnh đầu tiên của mỗi phiên để làm ảnh đại diện
    const query = `
      SELECT 
          p.id, 
          p.tieu_de, 
          p.gia_khoi_diem, 
          p.gia_hien_tai, 
          p.thoi_gian_bat_dau, 
          p.thoi_gian_ket_thuc, 
          p.trang_thai,
          u.ho_ten, 
          u.email,
          (
            SELECT duong_dan_anh 
            FROM anh_san_pham 
            WHERE ma_phien_dau_gia = p.id 
            LIMIT 1
          ) as hinh_anh
      FROM phien_dau_gia p
      JOIN nguoi_dung u ON p.ma_nguoi_ban = u.id
      ORDER BY p.thoi_gian_bat_dau DESC
    `;
    
    const [rows] = await pool.execute(query);

    return res.status(200).json({
      status: 'success',
      data: rows
    });

  } catch (error) {
    console.error('Lỗi khi lấy danh sách phiên đấu giá (Admin):', error);
    return res.status(500).json({
      status: 'error',
      message: 'Đã xảy ra lỗi khi lấy danh sách phiên đấu giá.'
    });
  }
};

/**
 * API: Lấy thông tin giá hiện tại và trạng thái của 1 phiên đấu giá cụ thể
 * Method: GET /api/admin/auctions/:id/price
 */
exports.getAuctionPrice = async (req, res) => {
  try {
    const { id } = req.params;
    const query = `SELECT gia_hien_tai, trang_thai FROM phien_dau_gia WHERE id = ?`;
    const [rows] = await pool.execute(query, [id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy phiên đấu giá.' });
    }
    
    return res.status(200).json({
      status: 'success',
      data: rows[0]
    });
  } catch (error) {
    console.error('Lỗi khi lấy giá phiên đấu giá (Admin):', error);
    return res.status(500).json({ status: 'error', message: 'Lỗi máy chủ.' });
  }
};
