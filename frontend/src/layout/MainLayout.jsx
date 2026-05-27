import React from 'react';
import Header from '../components/Header';

const MainLayout = ({ children }) => {
  return (
    // min-h-screen đảm bảo layout luôn cao ít nhất bằng 100% màn hình
    <div className="min-h-screen flex flex-col font-sans">
      
      {/* Header luôn nằm trên cùng */}
      <Header />
      
      {/* grow (flex-grow) giúp phần nội dung chính tự động giãn ra 
          đẩy các thành phần bên dưới (như Footer) xuống đáy */}
      <div className="grow">
        {children}
      </div>

      {/* Tuần sau bạn code thêm Footer thì nhét component <Footer /> vào đây */}
      
    </div>
  );
};

export default MainLayout;