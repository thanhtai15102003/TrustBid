import React, { useState, useEffect } from 'react';
import { useToast } from '../../common/ToastContext';
import { 
  User, Mail, Phone, MapPin, Calendar, CreditCard, Lock, 
  Camera, Upload, Wallet, Star, Gavel, ShoppingBag, PlusCircle, Package, LogOut, CheckCircle2, AlertCircle
} from 'lucide-react';

const Account = () => {
  const toast = useToast();
  // Lấy token từ localStorage (nếu có lưu lúc đăng nhập)
  const token = localStorage.getItem('token') || '';

  // Khởi tạo state User trống (sẽ lấy từ API)
  const [user, setUser] = useState({
    ho_ten: 'Đang tải...',
    email: 'Đang tải...',
    so_dien_thoai: 'Đang tải...',
    dia_chi: 'Chưa cập nhật',
    ngay_tao: 'Đang tải...',
    da_xac_thuc: 0
  });

  const [avatarPreview, setAvatarPreview] = useState(`https://ui-avatars.com/api/?name=Loading&background=ef4444&color=fff&bold=true&size=200`);

  // --- STATE QUẢN LÝ KYC ---
  const [kycStatus, setKycStatus] = useState(null); // 'PENDING', 'APPROVED', 'REJECTED'
  const [kycData, setKycData] = useState(null); // Lưu thông tin KYC đã gửi (ảnh, số cccd)
  const [kycForm, setKycForm] = useState({
    so_cccd: '',
    anh_cccd_truoc: null,
    anh_cccd_sau: null,
  });

  // --- STATE QUẢN LÝ ĐỔI MẬT KHẨU ---
  const [passwordForm, setPasswordForm] = useState({
    mat_khau_cu: '',
    mat_khau_moi: '',
    xac_nhan_mat_khau: ''
  });

  // Gọi API để lấy dữ liệu User và trạng thái KYC khi mới vào trang
  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!token) {
          setUser({
            ho_ten: 'Khách (Chưa đăng nhập)',
            email: 'Vui lòng đăng nhập',
            so_dien_thoai: '...',
            dia_chi: '...',
            ngay_tao: '...',
            da_xac_thuc: 0
          });
          setAvatarPreview('https://ui-avatars.com/api/?name=Guest&background=ef4444&color=fff');
          return;
        }

        // Gọi đồng thời 2 API để tối ưu tốc độ tải trang bằng fetch
        const [profileRes, kycRes] = await Promise.all([
          fetch('http://localhost:5000/api/user/profile', {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch('http://localhost:5000/api/kyc/status', {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        if (profileRes.status === 401 || kycRes.status === 401) {
          toast.warning("Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại!");
          localStorage.removeItem('token');
          window.location.reload();
          return;
        }

        const profileResData = await profileRes.json();
        const kycResData = await kycRes.json();

        // 1. Cập nhật thông tin User thật
        if (profileRes.ok && profileResData && profileResData.data) {
          const userData = profileResData.data;
          
          // Cập nhật lại localStorage để Header đồng bộ
          localStorage.setItem('user', JSON.stringify(userData));
          window.dispatchEvent(new Event('storage'));
          setUser({
            ho_ten: userData.ho_ten || 'Chưa cập nhật',
            email: userData.email || 'Chưa cập nhật',
            so_dien_thoai: userData.so_dien_thoai || 'Chưa cập nhật',
            dia_chi: userData.dia_chi || 'Chưa cập nhật địa chỉ',
            ngay_tao: userData.ngay_tao || 'Chưa rõ',
            da_xac_thuc: userData.da_xac_thuc || 0
          });

          // Hiển thị ảnh đại diện
          if (userData.anh_dai_dien) {
             setAvatarPreview(userData.anh_dai_dien.startsWith('/') ? `http://localhost:5000${userData.anh_dai_dien}` : userData.anh_dai_dien);
          } else {
             setAvatarPreview(`https://ui-avatars.com/api/?name=${encodeURIComponent(userData.ho_ten || 'User')}&background=ef4444&color=fff&bold=true&size=200`);
          }
        } else {
           // Nếu Backend trả về lỗi (ví dụ 404 Not Found)
           setUser({
            ho_ten: 'Lỗi tải dữ liệu',
            email: profileResData?.message || 'Không tìm thấy tài khoản',
            so_dien_thoai: '...',
            dia_chi: '...',
            ngay_tao: '...',
            da_xac_thuc: 0
          });
        }

        // 2. Cập nhật trạng thái KYC
        if (kycRes.ok && kycResData && kycResData.data) {
          setKycStatus(kycResData.data.trang_thai_duyet);
          setKycData(kycResData.data);
          setKycForm(prev => ({
            ...prev,
            so_cccd: kycResData.data.so_cccd
          }));
        }
      } catch (error) {
        console.error("Lỗi lấy dữ liệu từ server", error);
      }
    };
    fetchData();
  }, [token]);

  // --- HÀM XỬ LÝ ĐỔI ẢNH ĐẠI DIỆN ---
  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      // 1. Xem trước ảnh trên UI
      const imageUrl = URL.createObjectURL(file);
      setAvatarPreview(imageUrl);

      // 2. Gửi API
      if (!token) {
        toast.warning("Vui lòng đăng nhập để thay đổi ảnh đại diện!");
        return;
      }
      const formData = new FormData();
      formData.append('anh_dai_dien', file);

      try {
        const res = await fetch('http://localhost:5000/api/user/avatar', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        });
        
        const data = await res.json();
        
        if (res.ok) {
          toast.success("Cập nhật ảnh đại diện thành công!");
        } else {
          toast.error(data.message || "Lỗi cập nhật ảnh!");
        }
      } catch (error) {
        console.error("Lỗi upload avatar", error);
        toast.error("Có lỗi xảy ra khi cập nhật ảnh đại diện!");
      }
    }
  };

  // --- HÀM XỬ LÝ CẬP NHẬT THÔNG TIN CÁ NHÂN ---
  const handleUpdateProfile = async () => {
    if (!token) return toast.warning("Vui lòng đăng nhập!");
    if (!user.ho_ten || user.ho_ten.trim() === '') {
      return toast.info("Họ và tên không được để trống!");
    }

    try {
      const res = await fetch('http://localhost:5000/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ho_ten: user.ho_ten,
          so_dien_thoai: user.so_dien_thoai,
          dia_chi: user.dia_chi
        })
      });
      
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || "Cập nhật thành công!");
        // Cập nhật lại LocalStorage cho Header
        try {
          const currentLocalUser = JSON.parse(localStorage.getItem('user'));
          if (currentLocalUser) {
            currentLocalUser.ho_ten = user.ho_ten;
            localStorage.setItem('user', JSON.stringify(currentLocalUser));
            window.dispatchEvent(new Event('storage'));
          }
        } catch (e) {}
      } else {
        toast.error(data.message || "Có lỗi xảy ra khi cập nhật!");
      }
    } catch (error) {
      console.error("Lỗi cập nhật profile:", error);
      toast.error("Lỗi kết nối máy chủ!");
    }
  };

  // --- HÀM XỬ LÝ ĐỔI MẬT KHẨU ---
  const handleChangePassword = async () => {
    if (!passwordForm.mat_khau_cu || !passwordForm.mat_khau_moi || !passwordForm.xac_nhan_mat_khau) {
      return toast.warning("Vui lòng điền đầy đủ các trường mật khẩu!");
    }
    if (passwordForm.mat_khau_moi !== passwordForm.xac_nhan_mat_khau) {
      return toast.warning("Mật khẩu mới và xác nhận mật khẩu không khớp!");
    }
    if (passwordForm.mat_khau_moi.length < 6) {
      return toast.warning("Mật khẩu mới phải có ít nhất 6 ký tự!");
    }

    try {
      const res = await fetch('http://localhost:5000/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          mat_khau_cu: passwordForm.mat_khau_cu,
          mat_khau_moi: passwordForm.mat_khau_moi
        })
      });
      
      const data = await res.json();
      if (res.ok) {
        toast.success("Đổi mật khẩu thành công!");
        setPasswordForm({ mat_khau_cu: '', mat_khau_moi: '', xac_nhan_mat_khau: '' });
      } else {
        toast.error(data.message || "Lỗi đổi mật khẩu!");
      }
    } catch (error) {
      console.error("Lỗi khi đổi mật khẩu:", error);
      toast.error("Lỗi kết nối máy chủ!");
    }
  };

  // --- HÀM XỬ LÝ GỬI FORM KYC ---
  const handleKycSubmit = async () => {
    if (!kycForm.so_cccd || !kycForm.anh_cccd_truoc || !kycForm.anh_cccd_sau) {
      toast.warning("Vui lòng điền đủ 12 số CCCD và tải lên 2 mặt ảnh!");
      return;
    }
    if (!token) {
      toast.warning("Vui lòng đăng nhập trước khi gửi yêu cầu!");
      return;
    }

    const formData = new FormData();
    formData.append('so_cccd', kycForm.so_cccd);
    formData.append('anh_cccd_truoc', kycForm.anh_cccd_truoc);
    formData.append('anh_cccd_sau', kycForm.anh_cccd_sau);

    try {
      const res = await fetch('http://localhost:5000/api/kyc/submit', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      
      const data = await res.json();
      
      if (res.ok) {
        toast.success(data.message || "Đã gửi yêu cầu xác minh thành công!");
        // Chuyển trạng thái giao diện sang PENDING ngay lập tức
        setKycStatus('PENDING'); 
      } else {
        toast.error(data.message || "Có lỗi xảy ra khi gửi yêu cầu!");
      }
    } catch (error) {
      console.error("Lỗi gửi KYC", error);
      toast.error("Có lỗi xảy ra khi gửi yêu cầu xác minh!");
    }
  };

  // --- HÀM XỬ LÝ ĐĂNG XUẤT ---
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.dispatchEvent(new Event('storage'));
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-[1200px] mx-auto px-5">
        <h1 className="text-2xl font-extrabold text-slate-800 mb-6 tracking-tight">Quản lý Tài khoản</h1>

        <div className="flex flex-col-reverse lg:grid lg:grid-cols-12 gap-8">
          
          {/* ================= CỘT BÊN TRÁI ================= */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* 1. KHỐI THÔNG TIN CÁ NHÂN */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <User size={20} className="text-primary" /> Thông tin cơ bản
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Họ và tên</label>
                  <input type="text" value={user.ho_ten} onChange={(e) => setUser({...user, ho_ten: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm font-medium text-slate-800" />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Số điện thoại</label>
                  <input type="tel" value={user.so_dien_thoai} onChange={(e) => setUser({...user, so_dien_thoai: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm font-medium text-slate-800" />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[13px] font-bold text-slate-700 uppercase tracking-wide">
                      Email (Không thể sửa)
                    </label>
                    {user.da_xac_thuc ? (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-200 shadow-sm">
                        <CheckCircle2 size={12} strokeWidth={3} /> Đã xác thực
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-200 shadow-sm cursor-pointer hover:bg-amber-200 transition-colors" title="Bấm vào để xác thực ngay">
                        <AlertCircle size={12} strokeWidth={3} /> Chưa xác thực
                      </span>
                    )}
                  </div>
                  <input type="email" value={user.email} disabled className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl outline-none text-sm font-medium text-slate-500 cursor-not-allowed" />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Ngày tham gia</label>
                  <input type="text" value={user.ngay_tao} disabled className="w-full px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-xl outline-none text-sm font-medium text-slate-500 cursor-not-allowed" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Địa chỉ giao/nhận hàng</label>
                  <textarea rows="2" value={user.dia_chi} onChange={(e) => setUser({...user, dia_chi: e.target.value})} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm font-medium text-slate-800 resize-none"></textarea>
                </div>
              </div>
              <div className="mt-5 flex justify-end">
                <button 
                  onClick={handleUpdateProfile}
                  className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-all hover:shadow-[0_4px_12px_rgba(225,29,72,0.2)] hover:-translate-y-0.5"
                >
                  Lưu thay đổi
                </button>
              </div>
            </div>

            {/* 2. KHỐI ĐỔI MẬT KHẨU */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Lock size={20} className="text-primary" /> Đổi mật khẩu
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Mật khẩu hiện tại</label>
                  <input type="password" value={passwordForm.mat_khau_cu} onChange={(e) => setPasswordForm({...passwordForm, mat_khau_cu: e.target.value})} placeholder="••••••••" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary outline-none transition-all text-sm font-medium" />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Mật khẩu mới</label>
                  <input type="password" value={passwordForm.mat_khau_moi} onChange={(e) => setPasswordForm({...passwordForm, mat_khau_moi: e.target.value})} placeholder="••••••••" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary outline-none transition-all text-sm font-medium" />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Xác nhận mật khẩu mới</label>
                  <input type="password" value={passwordForm.xac_nhan_mat_khau} onChange={(e) => setPasswordForm({...passwordForm, xac_nhan_mat_khau: e.target.value})} placeholder="••••••••" className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary outline-none transition-all text-sm font-medium" />
                </div>
              </div>
              <div className="mt-5 flex justify-end">
                <button onClick={handleChangePassword} className="bg-slate-800 hover:bg-slate-900 text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-all hover:shadow-[0_4px_12px_rgba(15,23,42,0.2)] hover:-translate-y-0.5">
                  Cập nhật mật khẩu
                </button>
              </div>
            </div>

            {/* 3. KHỐI XÁC MINH DANH TÍNH (KYC) */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <CreditCard size={20} className="text-primary" /> Xác minh danh tính (CCCD)
                </h2>
                
                {/* Render Trạng Thái KYC */}
                {!kycStatus && <span className="bg-amber-100 text-amber-600 text-xs font-bold px-2.5 py-1 rounded-full">Chưa xác minh</span>}
                {kycStatus === 'PENDING' && <span className="bg-blue-100 text-blue-600 text-xs font-bold px-2.5 py-1 rounded-full">Đang chờ duyệt</span>}
                {kycStatus === 'APPROVED' && <span className="bg-emerald-100 text-emerald-600 text-xs font-bold px-2.5 py-1 rounded-full">Đã xác minh</span>}
                {kycStatus === 'REJECTED' && <span className="bg-red-100 text-red-600 text-xs font-bold px-2.5 py-1 rounded-full">Bị từ chối</span>}
              </div>

              {/* Lời nhắn khi bị từ chối */}
              {kycStatus === 'REJECTED' && kycData?.ly_do_tu_choi && (
                <div className="mb-5 p-4 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3 text-red-700">
                  <div className="mt-0.5 shrink-0"><AlertCircle size={20} /></div>
                  <div>
                    <h4 className="font-bold text-[15px]">Hồ sơ xác minh của bạn đã bị từ chối!</h4>
                    <p className="text-sm mt-1">Lý do từ Admin: <strong>{kycData.ly_do_tu_choi}</strong></p>
                    <p className="text-xs mt-1.5 text-red-600/80 font-medium">Vui lòng kiểm tra lại thông tin và nộp lại hình ảnh CCCD rõ nét hơn bên dưới.</p>
                  </div>
                </div>
              )}
              
              <div className="space-y-5">
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">Số Thẻ CCCD (12 số)</label>
                  <input 
                    type="text" 
                    placeholder="Nhập số căn cước công dân" 
                    value={kycForm.so_cccd}
                    onChange={(e) => setKycForm({...kycForm, so_cccd: e.target.value})}
                    disabled={kycStatus === 'PENDING' || kycStatus === 'APPROVED'} // Khóa nếu đang chờ hoặc đã duyệt
                    className="w-full md:w-1/2 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary outline-none transition-all text-sm font-medium disabled:opacity-60 disabled:cursor-not-allowed" 
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-2">
                  {/* Ảnh mặt trước */}
                  {kycData?.anh_cccd_truoc && (kycStatus === 'PENDING' || kycStatus === 'APPROVED') ? (
                    <div className="border-2 border-slate-200 rounded-xl overflow-hidden h-48 relative group">
                      <img src={kycData.anh_cccd_truoc.startsWith('/') ? `http://localhost:5000${kycData.anh_cccd_truoc}` : kycData.anh_cccd_truoc} className="w-full h-full object-cover" alt="Mặt trước CCCD" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-white font-bold text-sm">Ảnh mặt trước</span>
                      </div>
                    </div>
                  ) : (
                    <label className={`border-2 border-dashed border-slate-200 hover:border-primary bg-slate-50 hover:bg-rose-50/50 rounded-xl p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors h-48 group ${kycForm.anh_cccd_truoc ? 'border-primary bg-rose-50/20' : ''}`}>
                      <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors">
                        {kycForm.anh_cccd_truoc ? <CheckCircle2 className="text-emerald-500" size={24} /> : <Upload size={24} />}
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-bold text-slate-700 group-hover:text-primary">
                          {kycForm.anh_cccd_truoc ? 'Đã chọn ảnh mặt trước' : 'Tải ảnh Mặt Trước'}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">{kycForm.anh_cccd_truoc ? kycForm.anh_cccd_truoc.name : 'Hỗ trợ JPG, PNG (Tối đa 5MB)'}</p>
                      </div>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        disabled={kycStatus === 'PENDING' || kycStatus === 'APPROVED'}
                        onChange={(e) => setKycForm({...kycForm, anh_cccd_truoc: e.target.files[0]})}
                      />
                    </label>
                  )}

                  {/* Ảnh mặt sau */}
                  {kycData?.anh_cccd_sau && (kycStatus === 'PENDING' || kycStatus === 'APPROVED') ? (
                    <div className="border-2 border-slate-200 rounded-xl overflow-hidden h-48 relative group">
                      <img src={kycData.anh_cccd_sau.startsWith('/') ? `http://localhost:5000${kycData.anh_cccd_sau}` : kycData.anh_cccd_sau} className="w-full h-full object-cover" alt="Mặt sau CCCD" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="text-white font-bold text-sm">Ảnh mặt sau</span>
                      </div>
                    </div>
                  ) : (
                    <label className={`border-2 border-dashed border-slate-200 hover:border-primary bg-slate-50 hover:bg-rose-50/50 rounded-xl p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-colors h-48 group ${kycForm.anh_cccd_sau ? 'border-primary bg-rose-50/20' : ''}`}>
                      <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors">
                        {kycForm.anh_cccd_sau ? <CheckCircle2 className="text-emerald-500" size={24} /> : <Upload size={24} />}
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-bold text-slate-700 group-hover:text-primary">
                          {kycForm.anh_cccd_sau ? 'Đã chọn ảnh mặt sau' : 'Tải ảnh Mặt Sau'}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">{kycForm.anh_cccd_sau ? kycForm.anh_cccd_sau.name : 'Đảm bảo hình ảnh rõ nét, không lóa'}</p>
                      </div>
                      <input 
                        type="file" 
                        accept="image/*" 
                        className="hidden" 
                        disabled={kycStatus === 'PENDING' || kycStatus === 'APPROVED'}
                        onChange={(e) => setKycForm({...kycForm, anh_cccd_sau: e.target.files[0]})}
                      />
                    </label>
                  )}
                </div>
              </div>
              <div className="mt-5 flex justify-end">
                <button 
                  onClick={handleKycSubmit}
                  disabled={kycStatus === 'PENDING' || kycStatus === 'APPROVED'}
                  className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-xl font-bold text-sm transition-all hover:shadow-[0_4px_12px_rgba(225,29,72,0.2)] hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:shadow-none disabled:hover:-translate-y-0"
                >
                  {kycStatus === 'PENDING' ? 'Đang chờ duyệt...' : 'Gửi yêu cầu xác minh'}
                </button>
              </div>
            </div>

          </div>

          {/* ================= CỘT BÊN PHẢI ================= */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* 1. KHỐI AVATAR */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center text-center">
              <div className="relative group mb-4">
                <img 
                  src={avatarPreview} 
                  alt="Avatar" 
                  className="w-32 h-32 rounded-full object-cover border-4 border-slate-50 shadow-md transition-all group-hover:brightness-75"
                />
                {/* Nút upload chồng lên ảnh khi hover */}
                <label className="absolute inset-0 flex items-center justify-center rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="bg-black/50 w-full h-full rounded-full flex flex-col items-center justify-center text-white gap-1">
                    <Camera size={24} />
                    <span className="text-xs font-bold">Thay ảnh</span>
                  </div>
                  <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
                </label>
              </div>
              
              <h3 className="text-xl font-extrabold text-slate-800">{user.ho_ten}</h3>
              <p className="text-sm font-medium text-slate-500 mb-4">{user.email}</p>
              
              <div className="w-full flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="text-xs font-bold text-slate-500 uppercase">Trạng thái</span>
                {kycStatus === 'APPROVED' ? (
                  <span className="text-[13px] font-bold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 size={16} strokeWidth={2.5} /> Đã xác thực
                  </span>
                ) : (
                  <span className="text-[13px] font-bold text-amber-500 flex items-center gap-1">
                    <AlertCircle size={16} strokeWidth={2.5} /> Chưa xác thực
                  </span>
                )}
              </div>
            </div>

            {/* 2. KHỐI MENU ĐIỀU HƯỚNG */}
            <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-100">
              
              <div className="mb-2">
                <div className="px-4 py-3 bg-rose-50 rounded-xl mb-1 flex justify-between items-center border border-rose-100">
                  <div className="flex items-center gap-2 text-primary font-bold">
                    <Wallet size={20} />
                    <span>Ví TrustCoin</span>
                  </div>
                  <span className="font-extrabold text-primary">0</span>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 text-slate-700 hover:text-primary transition-colors text-[15px] font-bold">
                  <Gavel size={18} className="text-slate-400" /> Phiên đang tham gia
                </a>
                <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 text-slate-700 hover:text-primary transition-colors text-[15px] font-bold">
                  <ShoppingBag size={18} className="text-slate-400" /> Đơn hàng trúng đấu giá
                </a>
                <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 text-slate-700 hover:text-primary transition-colors text-[15px] font-bold">
                  <PlusCircle size={18} className="text-slate-400" /> Tạo phiên đấu giá mới
                </a>
                <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-50 text-slate-700 hover:text-primary transition-colors text-[15px] font-bold">
                  <Package size={18} className="text-slate-400" /> Tài sản đang đăng bán
                </a>
                
                <div className="h-[1px] bg-slate-100 my-2 mx-3"></div>
                
                <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-rose-500 text-rose-500 hover:text-white transition-all text-[15px] font-bold text-left">
                  <LogOut size={18} /> Đăng xuất
                </button>
              </div>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Account;