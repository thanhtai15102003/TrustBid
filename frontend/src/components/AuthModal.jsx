import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';

const AuthModal = ({ isOpen, onClose, initialView }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [showRegPwd, setShowRegPwd] = useState(false);
  const [showRegConfirmPwd, setShowRegConfirmPwd] = useState(false);

  useEffect(() => {
    setIsLogin(initialView === 'login');
  }, [initialView, isOpen]);

  if (!isOpen) return null;

  return (
    <div  className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      
      {/* Khung Modal chính - Tinh chỉnh lại bóng đổ và bo góc */}
      <div className="relative w-full max-w-[420px] bg-white rounded-[20px] shadow-[0_20px_50px_-12px_rgba(225,29,72,0.15)] overflow-hidden">
        
        {/* Thanh trang trí Gradient phía trên cùng */}
        <div className="h-1.5 w-full bg-gradient-to-r from-primary to-accent"></div>
        
        {/* Nút tắt Modal */}
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 z-10 p-2 text-slate-400 hover:text-primary hover:bg-rose-50 rounded-full transition-all"
        >
          <X size={20} strokeWidth={2.5} />
        </button>

        <div className="relative w-full overflow-hidden">
          <div 
            className={`flex w-[200%] transition-transform duration-500 ease-in-out ${
              isLogin ? 'translate-x-0' : '-translate-x-1/2'
            }`}
          >
            
            {/* ================= FORM ĐĂNG NHẬP ================= */}
            <div className="w-1/2 shrink-0 px-8 py-10">
              <div className="text-center mb-8">
                <h2 className="text-[26px] font-extrabold text-slate-800 mb-2 tracking-tight">Đăng nhập</h2>
                <p className="text-[15px] text-slate-500">Chào mừng bạn quay lại TrustBid</p>
              </div>

              <form className="flex flex-col gap-5" onSubmit={(e) => e.preventDefault()}>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Email</label>
                  <input 
                    type="email" 
                    placeholder="Nhập email của bạn" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-[15px] font-medium text-slate-800 placeholder:text-slate-400 placeholder:font-normal" 
                  />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-[13px] font-bold text-slate-700 uppercase tracking-wide">Mật khẩu</label>
                    <a href="#" className="text-[13px] font-bold text-primary hover:text-primary-hover transition-colors">Quên mật khẩu?</a>
                  </div>
                  <div className="relative">
                    <input 
                      type={showLoginPwd ? "text" : "password"} 
                      placeholder="••••••••" 
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-[15px] font-medium text-slate-800 placeholder:text-slate-400 placeholder:font-normal pr-12" 
                    />
                    <button 
                      type="button"
                      onClick={() => setShowLoginPwd(!showLoginPwd)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors cursor-pointer"
                    >
                      {showLoginPwd ? (
                        <EyeOff size={20} />
                      ) : (
                        <Eye size={20} />
                      )}
                    </button>
                  </div>
                </div>
                
                <button type="submit" className="w-full bg-primary hover:bg-primary-hover text-white py-3.5 rounded-xl font-bold text-[15px] mt-2 transition-all hover:shadow-[0_8px_20px_-6px_rgba(239,68,68,0.4)] hover:-translate-y-0.5">
                  ĐĂNG NHẬP
                </button>
              </form>

              <p className="text-center text-[15px] text-slate-500 mt-8 font-medium">
                Chưa có tài khoản?{' '}
                <button onClick={() => setIsLogin(false)} className="text-primary hover:text-primary-hover font-bold transition-colors">
                  Đăng ký ngay
                </button>
              </p>
            </div>

            {/* ================= FORM ĐĂNG KÝ ================= */}
            <div className="w-1/2 shrink-0 px-8 py-10">
              <div className="text-center mb-8">
                <h2 className="text-[26px] font-extrabold text-slate-800 mb-2 tracking-tight">Đăng ký</h2>
                <p className="text-[15px] text-slate-500">Tạo tài khoản để tham gia đấu giá</p>
              </div>

              <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Họ và Tên</label>
                  <input 
                    type="text" 
                    placeholder="Nguyễn Văn A" 
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-sm font-medium text-slate-800 placeholder:text-slate-400 placeholder:font-normal" 
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Số điện thoại *</label>
                    <input 
                      type="tel" 
                      placeholder="0901234567" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-sm font-medium text-slate-800 placeholder:text-slate-400 placeholder:font-normal" 
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Email</label>
                    <input 
                      type="email" 
                      placeholder="Email của bạn" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-sm font-medium text-slate-800 placeholder:text-slate-400 placeholder:font-normal" 
                    />
                  </div>
                </div>

                {/* Phần Mật khẩu đã được gộp vào 1 hàng 2 cột hoàn hảo */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Mật khẩu</label>
                    <div className="relative">
                      <input 
                        type={showRegPwd ? "text" : "password"} 
                        placeholder="••••••••" 
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-sm font-medium text-slate-800 placeholder:text-slate-400 placeholder:font-normal pr-10" 
                      />
                      <button 
                        type="button"
                        onClick={() => setShowRegPwd(!showRegPwd)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors cursor-pointer"
                      >
                        {showRegPwd ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Xác nhận MK</label>
                    <div className="relative">
                      <input 
                        type={showRegConfirmPwd ? "text" : "password"} 
                        placeholder="••••••••" 
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-sm font-medium text-slate-800 placeholder:text-slate-400 placeholder:font-normal pr-10" 
                      />
                      <button 
                        type="button"
                        onClick={() => setShowRegConfirmPwd(!showRegConfirmPwd)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors cursor-pointer"
                      >
                        {showRegConfirmPwd ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
                
                <button type="submit" className="w-full bg-accent hover:bg-accent-hover text-white py-3.5 rounded-xl font-bold text-[15px] mt-3 transition-all hover:shadow-[0_8px_20px_-6px_rgba(244,63,94,0.4)] hover:-translate-y-0.5">
                  TẠO TÀI KHOẢN
                </button>
              </form>

              <p className="text-center text-[15px] text-slate-500 mt-6 font-medium">
                Đã có tài khoản?{' '}
                <button onClick={() => setIsLogin(true)} className="text-primary hover:text-primary-hover font-bold transition-colors">
                  Đăng nhập
                </button>
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default AuthModal;