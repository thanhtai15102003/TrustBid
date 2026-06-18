import React, { useState } from 'react';
import { X, Eye, EyeOff, ArrowLeft } from 'lucide-react';

const ForgotPasswordModal = ({ isOpen, onClose, onOpenLogin }) => {
  const [step, setStep] = useState(1); // 1: Nhập email, 2: Nhập OTP & Mật khẩu mới
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Đóng modal và reset state
  const handleClose = () => {
    onClose();
    setTimeout(() => {
      setStep(1);
      setEmail('');
      setOtp('');
      setNewPassword('');
      setErrorMsg('');
      setSuccessMsg('');
    }, 300);
  };

  // Quay lại Đăng nhập
  const handleBackToLogin = () => {
    handleClose();
    if (onOpenLogin) onOpenLogin();
  };

  // Bước 1: Gửi yêu cầu quên mật khẩu
  const handleRequestOTP = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();

      if (res.ok && data.status === 'success') {
        setSuccessMsg(data.message);
        setStep(2); // Chuyển sang bước nhập OTP
      } else {
        setErrorMsg(data.message || 'Có lỗi xảy ra!');
      }
    } catch (error) {
      setErrorMsg('Không thể kết nối tới máy chủ!');
    } finally {
      setIsLoading(false);
    }
  };

  // Bước 2: Đặt lại mật khẩu mới
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, new_password: newPassword })
      });
      const data = await res.json();

      if (res.ok && data.status === 'success') {
        setSuccessMsg('Đặt lại mật khẩu thành công!');
        setTimeout(() => {
          handleBackToLogin();
        }, 2000);
      } else {
        setErrorMsg(data.message || 'Có lỗi xảy ra!');
      }
    } catch (error) {
      setErrorMsg('Không thể kết nối tới máy chủ!');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="relative w-full max-w-[400px] bg-white rounded-[20px] shadow-[0_20px_50px_-12px_rgba(225,29,72,0.15)] overflow-hidden">
        {/* Gradient Top */}
        <div className="h-1.5 w-full bg-gradient-to-r from-primary to-accent"></div>
        
        {/* Close Button */}
        <button 
          onClick={handleClose}
          className="absolute top-5 right-5 z-10 p-2 text-slate-400 hover:text-primary hover:bg-rose-50 rounded-full transition-all"
        >
          <X size={20} strokeWidth={2.5} />
        </button>

        {/* Back Button */}
        <button 
          onClick={handleBackToLogin}
          className="absolute top-5 left-5 z-10 p-2 text-slate-400 hover:text-primary hover:bg-rose-50 rounded-full transition-all"
        >
          <ArrowLeft size={20} strokeWidth={2.5} />
        </button>

        <div className="px-8 py-10">
          <div className="text-center mb-8 mt-2">
            <h2 className="text-[24px] font-extrabold text-slate-800 mb-2 tracking-tight">Quên mật khẩu</h2>
            <p className="text-[14px] text-slate-500">
              {step === 1 
                ? 'Nhập email của bạn để nhận mã khôi phục' 
                : 'Nhập mã OTP và tạo mật khẩu mới'}
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 text-[13px] text-rose-600 bg-rose-50 border border-rose-200 rounded-xl font-medium text-center">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="mb-4 p-3 text-[13px] text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-xl font-medium text-center">
              {successMsg}
            </div>
          )}

          {step === 1 ? (
            <form className="flex flex-col gap-5" onSubmit={handleRequestOTP}>
              <div>
                <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Email đăng ký</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Nhập email của bạn" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-[15px] font-medium text-slate-800 placeholder:text-slate-400 placeholder:font-normal" 
                />
              </div>
              <button 
                type="submit" 
                disabled={isLoading || !email}
                className={`w-full ${isLoading || !email ? 'bg-slate-400 cursor-not-allowed' : 'bg-primary hover:bg-primary-hover hover:shadow-[0_8px_20px_-6px_rgba(239,68,68,0.4)] hover:-translate-y-0.5'} text-white py-3.5 rounded-xl font-bold text-[15px] mt-2 transition-all flex justify-center items-center`}
              >
                {isLoading ? 'ĐANG XỬ LÝ...' : 'GỬI MÃ OTP'}
              </button>
            </form>
          ) : (
            <form className="flex flex-col gap-5" onSubmit={handleResetPassword}>
              <div>
                <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Mã OTP (từ email)</label>
                <input 
                  type="text" 
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                  maxLength={6}
                  placeholder="Nhập 6 số OTP" 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-[20px] font-bold tracking-[8px] text-center text-slate-800 placeholder:text-slate-300 placeholder:font-normal placeholder:tracking-normal" 
                />
              </div>
              <div>
                <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Mật khẩu mới</label>
                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    placeholder="••••••••" 
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-[15px] font-medium text-slate-800 placeholder:text-slate-400 placeholder:font-normal pr-12" 
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>
              <button 
                type="submit" 
                disabled={isLoading || !otp || !newPassword}
                className={`w-full ${(isLoading || !otp || !newPassword) ? 'bg-slate-400 cursor-not-allowed' : 'bg-primary hover:bg-primary-hover hover:shadow-[0_8px_20px_-6px_rgba(239,68,68,0.4)] hover:-translate-y-0.5'} text-white py-3.5 rounded-xl font-bold text-[15px] mt-2 transition-all flex justify-center items-center`}
              >
                {isLoading ? 'ĐANG CẬP NHẬT...' : 'ĐẶT LẠI MẬT KHẨU'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordModal;
