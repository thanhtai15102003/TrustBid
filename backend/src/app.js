const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

// Kết nối database ngay khi khởi động
require('./config/db');

const authRoutes = require('./routes/user/auth.route');

const app = express();
const server = http.createServer(app);

// Cấu hình Socket.io cho các tác vụ real-time đấu giá
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Khai báo các API Route
app.use('/api/auth', authRoutes);


// Định nghĩa một route kiểm tra sức khỏe server (Health Check)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'TrustBid Backend API đang hoạt động bình thường!',
    timestamp: new Date()
  });
});

// Quản lý các kết nối Socket.io cho Real-time Auction
io.on('connection', (socket) => {
  console.log(`🔌 Thiết bị kết nối Socket.io mới: ${socket.id}`);

  // Khi người dùng tham gia vào phòng đấu giá của sản phẩm cụ thể
  socket.on('join_auction', (productId) => {
    socket.join(`auction_${productId}`);
    console.log(`👤 Client ${socket.id} đã tham gia phòng đấu giá sản phẩm: ${productId}`);
  });

  // Khi có người dùng đặt giá mới (Place Bid)
  socket.on('place_bid', (bidData) => {
    // bidData = { productId, userId, userName, bidAmount, timestamp }
    console.log(`💰 Đặt giá mới nhận được:`, bidData);
    
    // Phát tán thông tin giá mới cho tất cả client đang theo dõi sản phẩm này
    io.to(`auction_${bidData.productId}`).emit('bid_updated', bidData);
  });

  // Khi mất kết nối
  socket.on('disconnect', () => {
    console.log(`❌ Thiết bị ngắt kết nối Socket.io: ${socket.id}`);
  });
});

// Middleware xử lý lỗi tập trung (Global Error Handler)
app.use((err, req, res, next) => {
  console.error('🔥 Lỗi hệ thống:', err.stack);
  res.status(err.status || 500).json({
    status: 'error',
    message: err.message || 'Lỗi server nội bộ!'
  });
});

// Khởi chạy server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server TrustBid đang chạy trên port: ${PORT}`);
  console.log(`📡 Hỗ trợ kết nối real-time qua Socket.io`);
});

module.exports = { app, server, io };
