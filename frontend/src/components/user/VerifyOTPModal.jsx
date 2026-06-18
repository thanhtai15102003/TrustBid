import React, { useState } from 'react';
import { X, Mail, CheckCircle } from 'lucide-react';

const VerifyOTPModal = ({ isOpen, onClose, email, onVerifySuccess }) => {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);

  if (!isOpen) return null;

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!otp || otp.length < 6) {
      return setError('Vui lòng nhập đủ 6 số OTP.');
    }

    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await response.json();

      if (response.ok && data.status === 'success') {
        setSuccess('Xác thực thành công! Đang chuyển hướng...');
        setTimeout(() => {
          onVerifySuccess(); // Mở form đăng nhập
          onClose(); // Đóng form OTP
          setOtp('');
          setSuccess('');
        }, 1500);
      } else {
        setError(data.message || 'Xác thực thất bại. Mã OTP không đúng.');
      }
    } catch (err) {
      setError('Lỗi máy chủ! Vui lòng thử lại sau.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setSuccess('');
    setIsResending(true);
    
    try {
      const response = await fetch('http://localhost:5000/api/auth/resend-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (response.ok && data.status === 'success') {
        setSuccess('Đã gửi lại mã OTP. Vui lòng kiểm tra email.');
      } else {
        setError(data.message || 'Không thể gửi lại OTP.');
      }
    } catch (err) {
      setError('Lỗi máy chủ! Vui lòng thử lại sau.');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="relative w-full max-w-md bg-white rounded-[20px] shadow-[0_20px_50px_-12px_rgba(225,29,72,0.15)] overflow-hidden">
        
        {/* Thanh trang trí Gradient */}
        <div className="h-1.5 w-full bg-gradient-to-r from-primary to-accent"></div>
        
        <button 
          onClick={onClose}
          className="absolute top-5 right-5 z-10 p-2 text-slate-400 hover:text-primary hover:bg-rose-50 rounded-full transition-all"
        >
          <X size={20} strokeWidth={2.5} />
        </button>

        <div className="px-8 py-10">
          <div className="flex justify-center mb-5">
            <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center text-primary">
              <Mail size={32} strokeWidth={2} />
            </div>
          </div>
          
          <div className="text-center mb-8">
            <h2 className="text-[26px] font-extrabold text-slate-800 mb-2 tracking-tight">Xác thực Email</h2>
            <p className="text-[15px] text-slate-500">
              Mã xác thực gồm 6 số đã được gửi đến <br />
              <span className="font-bold text-slate-800">{email}</span>
            </p>
          </div>

          <form className="flex flex-col gap-5" onSubmit={handleVerify}>
            {error && (
              <div className="p-3 text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl font-medium text-center">
                {error}
              </div>
            )}
            {success && (
              <div className="p-3 text-sm text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-xl font-medium text-center flex items-center justify-center gap-2">
                <CheckCircle size={18} />
                {success}
              </div>
            )}
            
            <div>
              <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide text-center">Nhập mã OTP</label>
              <input 
                type="text" 
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
                placeholder="••••••" 
                className="w-full text-center tracking-[0.5em] text-2xl px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all font-bold text-slate-800 placeholder:text-slate-300" 
              />
            </div>
            
            <button 
              type="submit" 
              disabled={isLoading || success.includes('Đang chuyển hướng')}
              className={`w-full ${isLoading ? 'bg-slate-400 cursor-not-allowed' : 'bg-primary hover:bg-primary-hover hover:shadow-[0_8px_20px_-6px_rgba(239,68,68,0.4)] hover:-translate-y-0.5'} text-white py-3.5 rounded-xl font-bold text-[15px] mt-2 transition-all`}
            >
              {isLoading ? 'ĐANG XÁC THỰC...' : 'XÁC NHẬN'}
            </button>
          </form>

          <p className="text-center text-[15px] text-slate-500 mt-8 font-medium">
            Chưa nhận được mã?{' '}
            <button 
              onClick={handleResend}
              disabled={isResending}
              className={`font-bold transition-colors ${isResending ? 'text-slate-400' : 'text-primary hover:text-primary-hover'}`}
            >
              {isResending ? 'Đang gửi...' : 'Gửi lại ngay'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyOTPModal;
