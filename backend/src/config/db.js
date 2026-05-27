const mysql = require('mysql2/promise');
require('dotenv').config();

// Tạo connection pool để tối ưu hiệu suất kết nối đến MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '123456',
  database: process.env.DB_NAME || 'trustbid',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Hàm kiểm tra kết nối khi khởi động ứng dụng
const checkConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Kết nối thành công đến cơ sở dữ liệu MySQL!');
    connection.release();
  } catch (error) {
    console.error('❌ Lỗi kết nối cơ sở dữ liệu MySQL:', error.message);
    console.log('⚠️  Lưu ý: Hãy đảm bảo bạn đã cài đặt MySQL, tạo database và cập nhật mật khẩu trong file .env');
  }
};

checkConnection();


module.exports = pool;
