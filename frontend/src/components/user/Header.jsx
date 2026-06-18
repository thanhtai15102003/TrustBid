import React, { useState, useEffect } from 'react';
// IMPORT THÊM CÁC ICON MỚI CHO DROPDOWN
import { Menu, X, ChevronDown, User, LogOut, Wallet, Star, Gavel, ShoppingBag, PlusCircle, Package, Settings, ShieldCheck } from 'lucide-react';
import AuthModal from './AuthModal';
import ForgotPasswordModal from './ForgotPasswordModal';
import VerifyOTPModal from './VerifyOTPModal';
import { Link } from 'react-router-dom';

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // State quản lý việc đóng/mở Modal và View hiển thị ban đầu
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authView, setAuthView] = useState('login'); 
  
  // State quản lý Modal Quên mật khẩu
  const [isForgotPwdModalOpen, setIsForgotPwdModalOpen] = useState(false);

  // State quản lý Modal OTP
  const [isVerifyOTPModalOpen, setIsVerifyOTPModalOpen] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');

  // State quản lý User sau khi đăng nhập
  const [user, setUser] = useState(null);

  const checkLoginStatus = () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        setUser(null);
      }
    } else {
      setUser(null);
    }
  };

  useEffect(() => {
    checkLoginStatus();
    window.addEventListener('storage', checkLoginStatus);
    return () => window.removeEventListener('storage', checkLoginStatus);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/'; // Đá văng về trang chủ và reset toàn bộ state
  };

  const openAuthModal = (view) => {
    setAuthView(view);
    setIsAuthModalOpen(true);
    setIsForgotPwdModalOpen(false);
    setIsVerifyOTPModalOpen(false);
    setIsMobileMenuOpen(false);
  };

  const openForgotPwdModal = () => {
    setIsAuthModalOpen(false);
    setIsForgotPwdModalOpen(true);
  };

  const avatarUrl = user?.anh_dai_dien 
    ? (user.anh_dai_dien.startsWith('/') ? `http://localhost:5000${user.anh_dai_dien}` : user.anh_dai_dien) 
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.ho_ten || 'User')}&background=ef4444&color=fff&bold=true`;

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
                <a href="/#categories-section" className="flex items-center gap-1.5 text-[15px] font-medium text-slate-700 hover:text-primary transition-colors">
                  Danh mục tài sản 
                </a>
              </li>
              <li><a href="#" className="text-[15px] font-medium text-slate-700 hover:text-primary transition-colors">Phòng đấu giá</a></li>
              <li><a href="#" className="text-[15px] font-medium text-slate-700 hover:text-primary transition-colors">Kiến thức</a></li>
            </ul>
          </nav>

          {/* Auth Buttons - Desktop */}
          <div className="hidden lg:flex items-center gap-4">
            {user ? (
              // ================= GIAO DIỆN DROPDOWN DESKTOP =================
              <div className="flex items-center gap-3 relative group">
                {/* Profile Pill */}
                <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 py-1.5 pl-1.5 pr-3 rounded-full cursor-pointer transition-all hover:border-primary/30 hover:shadow-sm">
                  <img 
                    src={avatarUrl} 
                    alt={user.ho_ten} 
                    className="w-8 h-8 rounded-full object-cover border border-white shadow-sm"
                  />
                  <span className="text-[14px] font-bold text-slate-700">{user.ho_ten}</span>
                  <ChevronDown size={14} className="text-slate-400 group-hover:rotate-180 transition-transform duration-300" />
                </div>
                
                {/* DROPDOWN MENU - Tự động hiện khi hover */}
                <div className="absolute right-0 top-[110%] w-[280px] bg-white border border-slate-100 rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 z-50 overflow-hidden">
                  
                  {/* Header: Số dư ví & Điểm uy tín */}
                  <div className="bg-slate-50 p-4 border-b border-slate-100">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-semibold text-slate-500 uppercase">Ví TrustCoin</span>
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Star size={10} className="fill-emerald-600" /> Uy tín: {user.diem_uy_tin || 100}
                      </span>
                    </div>
                    <div className="text-xl font-extrabold text-primary flex items-center gap-1.5">
                      <Wallet size={20} strokeWidth={2.5} />
                      {user.so_du_coin ? Number(user.so_du_coin).toLocaleString('vi-VN') : '0'} <span className="text-sm font-medium text-slate-400">coin</span>
                    </div>
                  </div>

                  {/* Body: Các chức năng */}
                  <div className="p-2 flex flex-col gap-0.5">
                    {/* Nhóm Người Mua */}
                    <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-rose-50 text-slate-700 hover:text-primary transition-colors text-[14px] font-medium">
                      <Gavel size={18} className="text-slate-400" /> Phiên đang tham gia
                    </a>
                    <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-rose-50 text-slate-700 hover:text-primary transition-colors text-[14px] font-medium">
                      <ShoppingBag size={18} className="text-slate-400" /> Đơn hàng trúng đấu giá
                    </a>
                    
                    <div className="h-[1px] bg-slate-100 my-1 mx-2"></div>
                    
                    {/* Nhóm Người Bán */}
                    <a href="/create-auction" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-rose-50 text-slate-700 hover:text-primary transition-colors text-[14px] font-medium">
                      <PlusCircle size={18} className="text-slate-400" /> Tạo phiên đấu giá mới
                    </a>
                    <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-rose-50 text-slate-700 hover:text-primary transition-colors text-[14px] font-medium">
                      <Package size={18} className="text-slate-400" /> Tài sản đang đăng bán
                    </a>

                    <div className="h-[1px] bg-slate-100 my-1 mx-2"></div>
                    
                    {/* Nhóm tài khoản */}
                    {(user.vai_tro === 'ADMIN' || user.vai_tro === 'admin') && (
                      <Link to="/admin/dashboard" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-emerald-50 text-emerald-700 hover:text-emerald-800 transition-colors text-[14px] font-bold bg-emerald-50/50 mb-1">
                        <ShieldCheck size={18} className="text-emerald-600" /> Hệ thống Admin
                      </Link>
                    )}
                    <Link to="/account" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-rose-50 text-slate-700 hover:text-primary transition-colors text-[14px] font-medium">
                      <Settings size={18} className="text-slate-400" /> Thông tin tài khoản
                    </Link>
                    <button 
                      onClick={handleLogout}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-rose-500 text-rose-600 hover:text-white transition-all text-[14px] font-bold w-full text-left mt-1"
                    >
                      <LogOut size={18} /> Đăng xuất
                    </button>
                  </div>
                </div>

              </div>
            ) : (
              <>
                <button onClick={() => openAuthModal('login')} className="text-sm font-medium text-slate-700 hover:text-primary transition-colors">
                  Đăng nhập
                </button>
                <button onClick={() => openAuthModal('register')} className="bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-all hover:-translate-y-[1px]">
                  Đăng ký tài khoản
                </button>
              </>
            )}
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
            <a href="/#categories-section" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center justify-between text-[15px] font-medium text-slate-700 hover:text-primary py-2 border-b border-slate-50">
              Danh mục tài sản
              <ChevronDown size={16} strokeWidth={2} />
            </a>
            <a href="#" className="text-[15px] font-medium text-slate-700 hover:text-primary py-2 border-b border-slate-50">Phòng đấu giá</a>
            <a href="#" className="text-[15px] font-medium text-slate-700 hover:text-primary py-2 border-b border-slate-50">Kiến thức</a>
            
            <div className="flex flex-col gap-3 mt-2 border-t border-slate-100 pt-4">
              {user ? (
                // ================= MENU ĐIỆN THOẠI ĐÃ TÍCH HỢP ĐẦY ĐỦ =================
                <>
                  {/* Thẻ Profile Mobile */}
                  <div className="flex items-center gap-3 p-3 mb-1 bg-slate-50 rounded-xl border border-slate-100">
                    <img 
                      src={avatarUrl} 
                      alt={user.ho_ten} 
                      className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                    />
                    <div className="flex-1 overflow-hidden">
                      <div className="text-[15px] font-bold text-slate-800 truncate">{user.ho_ten}</div>
                      <div className="text-xs font-medium text-slate-500 truncate">{user.email}</div>
                    </div>
                  </div>

                  {/* Danh sách tính năng trên Mobile */}
                  <div className="grid grid-cols-2 gap-2 mb-2">
                    <a href="#" className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-600 hover:text-primary transition-colors border border-slate-100 text-center">
                      <Wallet size={20} />
                      <span className="text-[12px] font-semibold text-slate-700">Ví TrustCoin</span>
                    </a>
                    <a href="#" className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-600 hover:text-primary transition-colors border border-slate-100 text-center">
                      <Gavel size={20} />
                      <span className="text-[12px] font-semibold text-slate-700">Đang đấu giá</span>
                    </a>
                    <a href="#" className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-600 hover:text-primary transition-colors border border-slate-100 text-center">
                      <ShoppingBag size={20} />
                      <span className="text-[12px] font-semibold text-slate-700">Đơn trúng đấu</span>
                    </a>
                    <a href="#" className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl bg-slate-50 hover:bg-rose-50 text-slate-600 hover:text-primary transition-colors border border-slate-100 text-center">
                      <Package size={20} />
                      <span className="text-[12px] font-semibold text-slate-700">Tài sản bán</span>
                    </a>
                  </div>
                  
                  {/* Nút Admin Mobile */}
                  {(user.vai_tro === 'ADMIN' || user.vai_tro === 'admin') && (
                    <Link to="/admin/dashboard" className="flex items-center justify-center gap-2 w-full p-3 mb-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold transition-colors border border-emerald-100 text-center">
                      <ShieldCheck size={18} /> Đi tới Hệ thống Admin
                    </Link>
                  )}
                  
                  <div className="flex gap-2">
                    <a href="#" className="flex-1 flex justify-center items-center gap-2 text-[14px] font-semibold text-slate-700 bg-slate-50 py-3 rounded-xl border border-slate-100 hover:bg-slate-100 transition-colors">
                      <Settings size={16} /> Cài đặt
                    </a>
                    <button 
                      onClick={handleLogout} 
                      className="flex-1 flex justify-center items-center gap-2 text-[14px] font-bold text-rose-600 bg-rose-50 py-3 rounded-xl hover:bg-rose-500 hover:text-white transition-all duration-300"
                    >
                      <LogOut size={16} /> Đăng xuất
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <button onClick={() => openAuthModal('login')} className="text-[15px] font-medium text-slate-700 text-center py-2 border border-slate-200 rounded-lg hover:bg-slate-50">
                    Đăng nhập
                  </button>
                  <button onClick={() => openAuthModal('register')} className="bg-primary hover:bg-primary-hover text-white py-2.5 rounded-lg font-semibold text-[15px] transition-colors">
                    Đăng ký tài khoản
                  </button>
                </>
              )}
            </div>
          </nav>
        </div>
      </header>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        initialView={authView} 
        onForgotPwd={openForgotPwdModal}
        onRegisterSuccess={(email) => {
          setRegisteredEmail(email);
          setIsVerifyOTPModalOpen(true);
        }}
      />

      <ForgotPasswordModal 
        isOpen={isForgotPwdModalOpen}
        onClose={() => setIsForgotPwdModalOpen(false)}
        onOpenLogin={() => {
          setIsForgotPwdModalOpen(false);
          openAuthModal('login');
        }}
      />

      <VerifyOTPModal 
        isOpen={isVerifyOTPModalOpen}
        onClose={() => setIsVerifyOTPModalOpen(false)}
        email={registeredEmail}
        onVerifySuccess={() => {
          setIsVerifyOTPModalOpen(false);
          openAuthModal('login');
        }}
      />
    </>
  );
};

export default Header;