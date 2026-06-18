const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) {
    return res.status(403).json({ status: 'error', message: 'Không có token cung cấp! Vui lòng đăng nhập.' });
  }

  try {
    // Tách phần "Bearer " ra khỏi token
    const bearerToken = token.split(' ')[1];
    if (!bearerToken) {
      return res.status(403).json({ status: 'error', message: 'Định dạng token không hợp lệ!' });
    }

    const decoded = jwt.verify(bearerToken, process.env.JWT_SECRET || 'trustbid_default_jwt_secret_key_2026');
    // Lưu thông tin người dùng vào request để các controller sau có thể dùng
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ status: 'error', message: 'Token không hợp lệ hoặc đã hết hạn!' });
  }
};

const verifyAdmin = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user && (req.user.vai_tro === 'ADMIN' || req.user.vai_tro === 'admin')) {
      next();
    } else {
      return res.status(403).json({ status: 'error', message: 'Truy cập bị từ chối! Yêu cầu quyền quản trị viên.' });
    }
  });
};

const verifyMember = (req, res, next) => {
  verifyToken(req, res, () => {
    if (req.user && req.user.vai_tro === 'MEMBER') {
      next();
    } else {
      return res.status(403).json({ status: 'error', message: 'Tài khoản Quản trị viên không được phép thực hiện chức năng của Khách hàng!' });
    }
  });
};

module.exports = { verifyToken, verifyAdmin, verifyMember };
