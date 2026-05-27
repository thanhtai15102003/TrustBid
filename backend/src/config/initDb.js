const mysql = require('mysql2/promise');
require('dotenv').config();

const initDatabase = async () => {
  // Đọc cấu hình kết nối MySQL
  const connectionConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '123456',
    port: process.env.DB_PORT || 3306,
  };

  let connection;

  try {
    console.log('🔄 Đang kết nối đến MySQL Server...');
    connection = await mysql.createConnection(connectionConfig);
    console.log('✅ Kết nối MySQL Server thành công.');

    // 1. Tạo database (Sử dụng tên DB người dùng đã cấu hình: trustbid)
    const dbName = process.env.DB_NAME || 'trustbid';
    console.log(`🔄 Đang tạo database "${dbName}" nếu chưa tồn tại...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    console.log(`✅ Đã sẵn sàng database: ${dbName}`);

    // Sử dụng database
    await connection.changeUser({ database: dbName });

    // 2. Tạo bảng nguoi_dung theo yêu cầu
    console.log('🔄 Đang tạo bảng "nguoi_dung"...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS nguoi_dung (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        mat_khau VARCHAR(255) NOT NULL,
        ho_ten VARCHAR(100) NOT NULL UNIQUE,
        so_dien_thoai VARCHAR(20) UNIQUE,
        anh_dai_dien VARCHAR(500),
        vai_tro ENUM('MEMBER', 'ADMIN') DEFAULT 'MEMBER',
        trang_thai ENUM('ACTIVE', 'BANNED') DEFAULT 'ACTIVE',
        ngay_tao TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);
    console.log('✅ Đã tạo bảng "nguoi_dung".');

    // 3. Tạo bảng products (Sản phẩm đấu giá liên kết với nguoi_dung)
    console.log('🔄 Đang tạo bảng "products"...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        start_price DECIMAL(15, 2) NOT NULL,
        current_price DECIMAL(15, 2) NOT NULL,
        bid_step DECIMAL(15, 2) NOT NULL,
        image_url VARCHAR(255),
        seller_id INT NOT NULL,
        end_time TIMESTAMP NOT NULL,
        status ENUM('active', 'ended', 'canceled') DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (seller_id) REFERENCES nguoi_dung(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);
    console.log('✅ Đã tạo bảng "products".');

    // 4. Tạo bảng bids (Lịch sử đặt giá liên kết với nguoi_dung)
    console.log('🔄 Đang tạo bảng "bids"...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS bids (
        id INT AUTO_INCREMENT PRIMARY KEY,
        product_id INT NOT NULL,
        bidder_id INT NOT NULL,
        bid_amount DECIMAL(15, 2) NOT NULL,
        bid_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        FOREIGN KEY (bidder_id) REFERENCES nguoi_dung(id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);
    console.log('✅ Đã tạo bảng "bids".');

    // 5. Chèn dữ liệu mẫu nếu chưa có dữ liệu trong bảng nguoi_dung
    const [rows] = await connection.query('SELECT COUNT(*) as count FROM nguoi_dung');
    if (rows[0].count === 0) {
      console.log('🔄 Đang chèn dữ liệu mẫu vào bảng "nguoi_dung"...');

      // Thêm 2 tài khoản mẫu (Mật khẩu được mã hóa sẵn từ bcrypt: '123456')
      // Hash của '123456' sử dụng bcrypt là: $2b$10$tZ261j3WjY3r62tI1o78G.XqR8B1G21/sXj15K4D.W6pWq6Z6W6Wq
      const hash123456 = '$2b$10$tZ261j3WjY3r62tI1o78G.XqR8B1G21/sXj15K4D.W6pWq6Z6W6Wq';
      await connection.query(`
        INSERT INTO nguoi_dung (id, email, mat_khau, ho_ten, so_dien_thoai, vai_tro, trang_thai) VALUES
        (1, 'triet@trustbid.vn', '${hash123456}', 'Nguyễn Minh Triết', '0912345678', 'MEMBER', 'ACTIVE'),
        (2, 'nam@trustbid.vn', '${hash123456}', 'Trần Hoàng Nam', '0987654321', 'MEMBER', 'ACTIVE');
      `);

      // Thêm sản phẩm đấu giá mẫu
      const twoHoursLater = new Date(Date.now() + 3600000 * 2).toISOString().slice(0, 19).replace('T', ' ');
      const fiveHoursLater = new Date(Date.now() + 3600000 * 5).toISOString().slice(0, 19).replace('T', ' ');

      await connection.query(`
        INSERT INTO products (id, title, description, start_price, current_price, bid_step, image_url, seller_id, end_time) VALUES
        (1, 'iPhone 15 Pro Max 512GB - Bản Quốc Tế', 'Máy mới 99%, đầy đủ phụ kiện hộp, bảo hành chính hãng Apple đến 12/2026.', 25000000.00, 26500000.00, 500000.00, 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600', 1, '${twoHoursLater}'),
        (2, 'MacBook Pro M3 Max 16-inch 36GB/1TB', 'Cấu hình siêu khủng cho lập trình viên và creator. Ngoại hình đẹp không vết xước.', 60000000.00, 61200000.00, 1000000.00, 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600', 2, '${fiveHoursLater}');
      `);

      // Thêm lịch sử thầu mẫu
      await connection.query(`
        INSERT INTO bids (product_id, bidder_id, bid_amount) VALUES
        (1, 2, 25500000.00),
        (1, 1, 26000000.00),
        (1, 2, 26500000.00),
        (2, 1, 61200000.00);
      `);

      console.log('✅ Chèn dữ liệu mẫu thành công!');
    } else {
      console.log('ℹ️  Bảng nguoi_dung đã chứa dữ liệu, bỏ qua bước chèn mẫu.');
    }

    console.log('\n🎉 KHỞI TẠO CƠ SỞ DỮ LIỆU HOÀN TẤT THÀNH CÔNG!');

  } catch (error) {
    console.error('❌ Lỗi khi khởi tạo cơ sở dữ liệu:', error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
};

initDatabase();
