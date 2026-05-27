import React, { useState } from 'react';
import { Menu, X, ChevronDown } from 'lucide-react';
import AuthModal from './AuthModal';

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // State quản lý việc đóng/mở Modal và View hiển thị ban đầu
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authView, setAuthView] = useState('login'); // 'login' hoặc 'register'

  // Hàm tiện ích để mở modal và tự động đóng menu mobile (nếu đang mở)
  const openAuthModal = (view) => {
    setAuthView(view);
    setIsAuthModalOpen(true);
    setIsMobileMenuOpen(false); // Ẩn menu mobile khi modal hiện lên
  };

 return (
    <>
      <header className="sticky top-0 z-50 bg-white shadow-sm relative">
        <div className="max-w-[1200px] mx-auto px-5 flex justify-between items-center h-[70px]">
          {/* Logo */}
          <a href="/" className="flex items-center gap-2.5 hover:-translate-y-[1px] transition-transform z-50">
            <svg className="rounded-xl shadow-[0_4px_12px_rgba(225,29,72,0.25)] w-8 h-8 lg:w-9 lg:h-9" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="36" height="36" rx="10" fill="url(#logo_grad)" />
              <path d="M12 25L20 17" stroke="white" strokeWidth="3" strokeLinecap="round" />
              <path d="M16 13L24 21" stroke="white" strokeWidth="6" strokeLinecap="round" />
              <path d="M10 29H26" stroke="white" strokeWidth="3" strokeLinecap="round" />
              <defs>
                <linearGradient id="logo_grad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#ef4444" />
                  <stop offset="1" stopColor="#9f1239" />
                </linearGradient>
              </defs>
            </svg>
            <div className="text-xl lg:text-2xl font-extrabold tracking-tight">
              <span className="text-slate-800">Trust</span>
              <span className="text-primary">Bid</span>
            </div>
          </a>

          {/* Navigation - Desktop */}
          <nav className="hidden lg:block">
            <ul className="flex gap-8">
              <li>
                <a href="#" className="flex items-center gap-1.5 text-[15px] font-medium text-slate-700 hover:text-primary transition-colors">
                  Danh mục tài sản 
                  <ChevronDown size={14} strokeWidth={2.5} />
                </a>
              </li>
              <li><a href="#" className="text-[15px] font-medium text-slate-700 hover:text-primary transition-colors">Phòng đấu giá</a></li>
              <li><a href="#" className="text-[15px] font-medium text-slate-700 hover:text-primary transition-colors">Kiến thức</a></li>
            </ul>
          </nav>

          {/* Auth Buttons - Desktop */}
          <div className="hidden lg:flex items-center gap-4">
            <button onClick={() => openAuthModal('login')} className="text-sm font-medium text-slate-700 hover:text-primary transition-colors">
              Đăng nhập
            </button>
            <button onClick={() => openAuthModal('register')} className="bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-all hover:-translate-y-[1px]">
              Đăng ký tài khoản
            </button>
          </div>

          {/* Hamburger Menu Button - Mobile */}
          <button 
            className="lg:hidden text-slate-700 p-2 hover:bg-slate-100 rounded-md transition-colors z-50 cursor-pointer"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X size={26} strokeWidth={2} />
            ) : (
              <Menu size={26} strokeWidth={2} />
            )}
          </button>
        </div>

        {/* Mobile Menu Dropdown */}
        <div className={`lg:hidden absolute top-[70px] left-0 w-full bg-white border-b border-slate-100 shadow-lg transition-all duration-300 ease-in-out origin-top ${isMobileMenuOpen ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-0 pointer-events-none'}`}>
          <nav className="px-5 py-4 flex flex-col gap-4">
            <a href="#" className="flex items-center justify-between text-[15px] font-medium text-slate-700 hover:text-primary py-2 border-b border-slate-50">
              Danh mục tài sản
              <ChevronDown size={16} strokeWidth={2} />
            </a>
            <a href="#" className="text-[15px] font-medium text-slate-700 hover:text-primary py-2 border-b border-slate-50">Phòng đấu giá</a>
            <a href="#" className="text-[15px] font-medium text-slate-700 hover:text-primary py-2 border-b border-slate-50">Kiến thức</a>
            
            <div className="flex flex-col gap-3 mt-2">
              <button onClick={() => openAuthModal('login')} className="text-[15px] font-medium text-slate-700 text-center py-2 border border-slate-200 rounded-lg hover:bg-slate-50">
                Đăng nhập
              </button>
              <button onClick={() => openAuthModal('register')} className="bg-primary hover:bg-primary-hover text-white py-2.5 rounded-lg font-semibold text-[15px] transition-colors">
                Đăng ký tài khoản
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Gọi Modal ra ngoài cùng của Header */}
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        initialView={authView} 
      />
    </>
  );
};

export default Header;