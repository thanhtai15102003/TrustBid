import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requiredRole }) => {
  // 1. Lấy thông tin user từ localStorage
  const userStr = localStorage.getItem('user');
  
  if (!userStr) {
    // Nếu chưa đăng nhập -> Chuyển hướng về trang chủ
    return <Navigate to="/" replace />;
  }

  try {
    const user = JSON.parse(userStr);
    
    // 2. Nếu Route có yêu cầu một role cụ thể (VD: 'ADMIN')
    if (requiredRole && user.vai_tro !== requiredRole) {
      // Đã đăng nhập nhưng KHÔNG ĐÚNG vai trò -> Chuyển hướng về trang chủ
      // Hoặc có thể tạo riêng một trang báo lỗi 403 Forbidden
      return <Navigate to="/" replace />;
    }

    // 3. Nếu mọi thứ hợp lệ -> Hiển thị component bên trong
    return children;
  } catch (error) {
    // Nếu chuỗi JSON bị lỗi -> Bắt buộc về trang chủ
    return <Navigate to="/" replace />;
  }
};

export default ProtectedRoute;
