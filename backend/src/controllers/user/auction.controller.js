const pool = require('../../config/db');

/**
 * API: Tạo mới phiên đấu giá (Chờ duyệt)
 * Route: POST /api/user/auction/create
 * Middleware: verifyToken, uploadAuction.array('images', 5)
 */
exports.createAuction = async (req, res) => {
  let connection;
  try {
    // 1. Lấy thông tin user từ token (đã qua middleware verifyToken)
    const ma_nguoi_ban = req.user.id;

    // 2. Lấy thông tin từ request body
    const {
      ma_danh_muc,
      tieu_de,
      mo_ta,
      gia_khoi_diem,
      buoc_gia,
      thoi_gian_bat_dau,
      thoi_gian_ket_thuc
    } = req.body;

    // Validate dữ liệu đầu vào cơ bản
    if (!ma_danh_muc || !tieu_de || !gia_khoi_diem || !buoc_gia || !thoi_gian_bat_dau || !thoi_gian_ket_thuc) {
      return res.status(400).json({
        status: 'error',
        message: 'Vui lòng cung cấp đầy đủ thông tin bắt buộc cho phiên đấu giá!'
      });
    }

    if (new Date(thoi_gian_bat_dau) >= new Date(thoi_gian_ket_thuc)) {
      return res.status(400).json({
        status: 'error',
        message: 'Thời gian kết thúc phải diễn ra sau thời gian bắt đầu!'
      });
    }

    // 3. Kiểm tra xem người dùng có tải lên ảnh sản phẩm hay không
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Vui lòng tải lên ít nhất 1 ảnh sản phẩm!'
      });
    }

    // Lấy kết nối từ pool để dùng Transaction (Đảm bảo tính toàn vẹn dữ liệu)
    connection = await pool.getConnection();
    
    // 3.5. Kiểm tra tài khoản đã được duyệt KYC hay chưa thông qua bảng xac_minh_kyc
    const checkKycQuery = `SELECT trang_thai_duyet FROM xac_minh_kyc WHERE ma_nguoi_dung = ? AND trang_thai_duyet = 'APPROVED' LIMIT 1`;
    const [kycRows] = await connection.execute(checkKycQuery, [ma_nguoi_ban]);
    
    if (kycRows.length === 0) {
      return res.status(403).json({
        status: 'error',
        message: 'Tài khoản của bạn chưa được xác minh danh tính (KYC) hoặc yêu cầu chưa được duyệt. Không thể đăng phiên đấu giá!'
      });
    }

    await connection.beginTransaction();

    // 4. Kiểm tra xem danh mục có tồn tại và đang hoạt động trong bảng `danh_muc` hay không
    const checkCategoryQuery = `SELECT id FROM danh_muc WHERE id = ? AND trang_thai_hoat_dong = 1`;
    const [categoryRows] = await connection.execute(checkCategoryQuery, [ma_danh_muc]);
    
    if (categoryRows.length === 0) {
      await connection.rollback(); // Hoàn tác transaction nếu lỗi
      return res.status(404).json({
        status: 'error',
        message: 'Danh mục không tồn tại hoặc đã bị vô hiệu hóa!'
      });
    }

    // 5. Thêm phiên đấu giá vào bảng `phien_dau_gia`
    // Trạng thái mặc định sẽ là 'PENDING' theo như cấu trúc Database
    // Giá hiện tại lúc khởi tạo sẽ bằng giá khởi điểm
    const insertAuctionQuery = `
      INSERT INTO phien_dau_gia 
        (ma_nguoi_ban, ma_danh_muc, tieu_de, mo_ta, gia_khoi_diem, buoc_gia, gia_hien_tai, thoi_gian_bat_dau, thoi_gian_ket_thuc, trang_thai)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING')
    `;
    const [auctionResult] = await connection.execute(insertAuctionQuery, [
      ma_nguoi_ban,
      ma_danh_muc,
      tieu_de,
      mo_ta || null,
      gia_khoi_diem,
      buoc_gia,
      gia_khoi_diem, // gia_hien_tai = gia_khoi_diem
      thoi_gian_bat_dau,
      thoi_gian_ket_thuc
    ]);

    const auctionId = auctionResult.insertId;

    // 6. Thêm các ảnh sản phẩm vào bảng `anh_san_pham`
    // req.files là một mảng do uploadAuction.array() trả về, mỗi file chứa đường dẫn Cloudinary trong `path`
    const insertImagesQuery = `
      INSERT INTO anh_san_pham (ma_phien_dau_gia, duong_dan_anh)
      VALUES ?
    `;
    
    // Chuẩn bị dữ liệu để insert nhiều dòng cùng lúc (bulk insert)
    const imageValues = req.files.map(file => [auctionId, file.path]);

    await connection.query(insertImagesQuery, [imageValues]);

    // Nếu mọi thứ thành công, commit transaction
    await connection.commit();

    return res.status(201).json({
      status: 'success',
      message: 'Tạo phiên đấu giá thành công! Vui lòng chờ Admin phê duyệt.',
      data: {
        auctionId: auctionId
      }
    });

  } catch (error) {
    // Nếu có lỗi, rollback transaction để không lưu dữ liệu rác
    if (connection) {
      await connection.rollback();
    }
    console.error('🔥 Lỗi khi tạo phiên đấu giá:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Đã xảy ra lỗi hệ thống khi tạo phiên đấu giá.'
    });
  } finally {
    // Luôn luôn trả kết nối về pool
    if (connection) {
      connection.release();
    }
  }
};
