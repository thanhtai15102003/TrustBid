import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';

const AuthModal = ({ isOpen, onClose, initialView, onForgotPwd, onRegisterSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [showLoginPwd, setShowLoginPwd] = useState(false);
  const [showRegPwd, setShowRegPwd] = useState(false);
  const [showRegConfirmPwd, setShowRegConfirmPwd] = useState(false);

  // State Đăng nhập
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // State Đăng ký
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regError, setRegError] = useState('');
  const [isRegLoading, setIsRegLoading] = useState(false);

  useEffect(() => {
    setIsLogin(initialView === 'login');
    setLoginError(''); // Xóa lỗi cũ khi mở lại modal
    setRegError('');
    if (!isOpen) {
      setLoginEmail('');
      setLoginPassword('');
      setRegName('');
      setRegPhone('');
      setRegEmail('');
      setRegPassword('');
      setRegConfirmPassword('');
      setShowLoginPwd(false);
      setShowRegPwd(false);
      setShowRegConfirmPwd(false);
    }
  }, [initialView, isOpen]);

  // Xử lý gọi API Đăng nhập
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, mat_khau: loginPassword }),
      });

      const data = await response.json();

      if (response.ok && data.status === 'success') {
        // Lưu dữ liệu đăng nhập
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        
        // Gửi sự kiện để Navbar nhận diện thay đổi
        window.dispatchEvent(new Event('storage'));
        
        onClose(); // Đóng Modal thành công
        
        // Tự động chuyển hướng nếu là ADMIN
        if (data.data.user.vai_tro === 'ADMIN' || data.data.user.vai_tro === 'admin') {
          window.location.href = '/admin/dashboard';
        }
      } else {
        setLoginError(data.message || 'Đăng nhập thất bại!');
      }
    } catch (error) {
      setLoginError('Lỗi máy chủ! Vui lòng kiểm tra lại kết nối.');
    } finally {
      setIsLoading(false);
    }
  };

  // Xử lý gọi API Đăng ký
  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError('');

    if (regPassword !== regConfirmPassword) {
      return setRegError('Mật khẩu xác nhận không khớp!');
    }

    if (regPassword.length < 6) {
      return setRegError('Mật khẩu phải chứa ít nhất 6 ký tự!');
    }

    setIsRegLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: regEmail,
          mat_khau: regPassword,
          ho_ten: regName,
          so_dien_thoai: regPhone,
        }),
      });

      const data = await response.json();

      if (response.ok && data.status === 'success') {
        // Mở modal OTP với email vừa đăng ký
        if (onRegisterSuccess) {
          onRegisterSuccess(regEmail);
        }
        onClose(); // Đóng Modal đăng ký/đăng nhập
      } else {
        setRegError(data.message || 'Đăng ký thất bại!');
      }
    } catch (error) {
      setRegError('Lỗi máy chủ! Vui lòng kiểm tra lại kết nối.');
    } finally {
      setIsRegLoading(false);
    }
  };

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

              <form className="flex flex-col gap-5" onSubmit={handleLogin} autoComplete="off">
                {loginError && (
                  <div className="p-3 text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl font-medium text-center">
                    {loginError}
                  </div>
                )}
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Email</label>
                  <input 
                    type="email" 
                    autoComplete="off"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                    placeholder="Nhập email của bạn" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-[15px] font-medium text-slate-800 placeholder:text-slate-400 placeholder:font-normal" 
                  />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-[13px] font-bold text-slate-700 uppercase tracking-wide">Mật khẩu</label>
                    <a href="#" onClick={(e) => { e.preventDefault(); if (onForgotPwd) onForgotPwd(); }} className="text-[13px] font-bold text-primary hover:text-primary-hover transition-colors">Quên mật khẩu?</a>
                  </div>
                  <div className="relative">
                    <input 
                      type={showLoginPwd ? "text" : "password"} 
                      autoComplete="new-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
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
                
                <button 
                  type="submit" 
                  disabled={isLoading}
                  className={`w-full ${isLoading ? 'bg-slate-400 cursor-not-allowed' : 'bg-primary hover:bg-primary-hover hover:shadow-[0_8px_20px_-6px_rgba(239,68,68,0.4)] hover:-translate-y-0.5'} text-white py-3.5 rounded-xl font-bold text-[15px] mt-2 transition-all`}
                >
                  {isLoading ? 'ĐANG ĐĂNG NHẬP...' : 'ĐĂNG NHẬP'}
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

              <form className="flex flex-col gap-4" onSubmit={handleRegister} autoComplete="off">
                {regError && (
                  <div className="p-3 text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl font-medium text-center">
                    {regError}
                  </div>
                )}
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Họ và Tên</label>
                  <input 
                    type="text" 
                    autoComplete="off"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    required
                    placeholder="Nguyễn Văn A" 
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-sm font-medium text-slate-800 placeholder:text-slate-400 placeholder:font-normal" 
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Số điện thoại *</label>
                    <input 
                      type="tel" 
                      autoComplete="off"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      required
                      placeholder="0901234567" 
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-sm font-medium text-slate-800 placeholder:text-slate-400 placeholder:font-normal" 
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Email</label>
                    <input 
                      type="email" 
                      autoComplete="off"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      required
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
                        autoComplete="new-password"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        required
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
                        autoComplete="new-password"
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        required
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
                
                <button 
                  type="submit" 
                  disabled={isRegLoading}
                  className={`w-full ${isRegLoading ? 'bg-slate-400 cursor-not-allowed' : 'bg-accent hover:bg-accent-hover hover:shadow-[0_8px_20px_-6px_rgba(244,63,94,0.4)] hover:-translate-y-0.5'} text-white py-3.5 rounded-xl font-bold text-[15px] mt-3 transition-all`}
                >
                  {isRegLoading ? 'ĐANG TẠO...' : 'TẠO TÀI KHOẢN'}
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