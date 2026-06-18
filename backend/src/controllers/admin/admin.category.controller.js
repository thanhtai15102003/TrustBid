const db = require('../../config/db');

// Hàm tiện ích tạo slug từ tiếng Việt (Ví dụ: Điện thoại -> dien-thoai)
const generateSlug = (text) => {
  return text
    .toString()
    .normalize('NFD') // Tách dấu ra khỏi ký tự
    .replace(/[\u0300-\u036f]/g, '') // Bỏ dấu
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-') // Đổi khoảng trắng thành gạch ngang
    .replace(/[^\w-]+/g, '') // Bỏ các ký tự đặc biệt
    .replace(/--+/g, '-'); // Gộp các gạch ngang liên tiếp
};

// API: Lấy danh sách danh mục
const getAllCategories = async (req, res) => {
  try {
    const [categories] = await db.query('SELECT id, ten_danh_muc, duong_dan_slug, trang_thai_hoat_dong FROM danh_muc ORDER BY id DESC');
    return res.status(200).json({
      status: 'success',
      data: categories
    });
  } catch (error) {
    console.error('Lỗi khi lấy danh mục:', error);
    return res.status(500).json({ status: 'error', message: 'Lỗi server khi lấy danh sách danh mục!' });
  }
};

// API: Tạo danh mục mới
const createCategory = async (req, res) => {
  try {
    const { ten_danh_muc } = req.body;
    if (!ten_danh_muc) {
      return res.status(400).json({ status: 'error', message: 'Tên danh mục không được để trống!' });
    }

    const duong_dan_slug = generateSlug(ten_danh_muc);

    // Kiểm tra xem danh mục đã tồn tại chưa (Dựa vào slug)
    const [existing] = await db.query('SELECT id FROM danh_muc WHERE duong_dan_slug = ?', [duong_dan_slug]);
    if (existing.length > 0) {
      return res.status(400).json({ status: 'error', message: 'Danh mục này đã tồn tại!' });
    }

    // Mặc định tạo ra thì sẽ hoạt động (trang_thai_hoat_dong = 1)
    const [result] = await db.query(
      'INSERT INTO danh_muc (ten_danh_muc, duong_dan_slug, trang_thai_hoat_dong) VALUES (?, ?, ?)',
      [ten_danh_muc, duong_dan_slug, 1]
    );

    return res.status(201).json({
      status: 'success',
      message: 'Thêm danh mục thành công!',
      data: {
        id: result.insertId,
        ten_danh_muc,
        duong_dan_slug,
        trang_thai_hoat_dong: 1
      }
    });
  } catch (error) {
    console.error('Lỗi khi thêm danh mục:', error);
    return res.status(500).json({ status: 'error', message: 'Lỗi server khi thêm danh mục!' });
  }
};

// API: Sửa tên danh mục
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { ten_danh_muc } = req.body;
    
    if (!ten_danh_muc) {
      return res.status(400).json({ status: 'error', message: 'Tên danh mục không được để trống!' });
    }

    const duong_dan_slug = generateSlug(ten_danh_muc);

    // Kiểm tra trùng lặp tên (trừ cái danh mục đang sửa ra)
    const [existing] = await db.query('SELECT id FROM danh_muc WHERE duong_dan_slug = ? AND id != ?', [duong_dan_slug, id]);
    if (existing.length > 0) {
      return res.status(400).json({ status: 'error', message: 'Tên danh mục này đã bị trùng!' });
    }

    await db.query('UPDATE danh_muc SET ten_danh_muc = ?, duong_dan_slug = ? WHERE id = ?', [ten_danh_muc, duong_dan_slug, id]);

    return res.status(200).json({
      status: 'success',
      message: 'Cập nhật danh mục thành công!',
      data: {
        id: parseInt(id),
        ten_danh_muc,
        duong_dan_slug
      }
    });
  } catch (error) {
    console.error('Lỗi khi cập nhật danh mục:', error);
    return res.status(500).json({ status: 'error', message: 'Lỗi server khi cập nhật danh mục!' });
  }
};

// API: Bật/tắt trạng thái hoạt động
const toggleStatus = async (req, res) => {
  try {
    const { id } = req.params;
    
    const [categories] = await db.query('SELECT trang_thai_hoat_dong FROM danh_muc WHERE id = ?', [id]);
    if (categories.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Không tìm thấy danh mục!' });
    }

    const currentStatus = categories[0].trang_thai_hoat_dong;
    const newStatus = currentStatus === 1 ? 0 : 1;

    await db.query('UPDATE danh_muc SET trang_thai_hoat_dong = ? WHERE id = ?', [newStatus, id]);

    return res.status(200).json({
      status: 'success',
      message: newStatus === 1 ? 'Đã bật hiển thị danh mục!' : 'Đã ẩn danh mục!',
      data: { id: parseInt(id), trang_thai_hoat_dong: newStatus }
    });
  } catch (error) {
    console.error('Lỗi khi cập nhật trạng thái danh mục:', error);
    return res.status(500).json({ status: 'error', message: 'Lỗi server khi cập nhật trạng thái!' });
  }
};

module.exports = {
  getAllCategories,
  createCategory,
  updateCategory,
  toggleStatus
};
