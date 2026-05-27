import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MainLayout from './layout/MainLayout';
import Home from './page/Home';
// import About from './page/About';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        
        {/* Route dành cho Khách & Thành viên (Có Header) */}
        <Route 
          path="/" 
          element={
            <MainLayout>
              <Home />
            </MainLayout>
          } 
        />
        
        {/* Route trang About (Mở comment khi nào bạn làm trang này) */}
        {/* <Route 
          path="/about" 
          element={
            <MainLayout>
              <About />
            </MainLayout>
          } 
        /> */}

        {/* MẸO CHO TUẦN SAU: 
            Các trang Đăng nhập / Đăng ký thường không cần Header, 
            bạn có thể gọi Route trực tiếp không qua MainLayout như thế này:
            <Route path="/login" element={<Login />} /> 
        */}

      </Routes>
    </BrowserRouter>
  );
}

export default App;