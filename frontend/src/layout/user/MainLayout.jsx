import React from 'react';
import Header from '../../components/user/Header';
import Footer from '../../components/user/Footer';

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

      {/* Footer nằm ở dưới cùng */}
      <Footer />
      
    </div>
  );
};

export default MainLayout;