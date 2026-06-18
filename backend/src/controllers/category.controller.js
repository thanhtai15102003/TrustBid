const pool = require('../config/db');

/**
 * API: Lấy danh sách danh mục đang hoạt động
 * Route: GET /api/categories
 * Quyền: Public (Tất cả mọi người đều xem được)
 */
exports.getAllCategories = async (req, res) => {
  let connection;
  try {
    connection = await pool.getConnection();
    
    // Lấy tất cả danh mục có trạng thái hoạt động = 1
    const [categories] = await connection.execute(
      'SELECT id, ten_danh_muc, duong_dan_slug FROM danh_muc WHERE trang_thai_hoat_dong = 1 ORDER BY id ASC'
    );

    return res.status(200).json({
      status: 'success',
      data: categories
    });

  } catch (error) {
    console.error('Lỗi khi lấy danh sách danh mục:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Lỗi server khi tải danh mục.'
    });
  } finally {
    if (connection) connection.release();
  }
};
