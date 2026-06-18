import React, { useState, useEffect } from 'react';
import { 
  Search, Eye, Lock, Unlock, 
  CheckCircle2, ShieldAlert, ShieldCheck, User, X
} from 'lucide-react';
import { useToast } from '../../common/ToastContext';
import Pagination from '../../common/Pagination';

const getImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  if (path.startsWith('/')) return `http://localhost:5000${path}`;
  return `http://localhost:5000/${path}`;
};

const UsersManagement = () => {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // States cho bộ lọc
  const [searchTerm, setSearchTerm] = useState('');
  const [filterVerification, setFilterVerification] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  // State cho Modal chi tiết
  const [selectedUser, setSelectedUser] = useState(null);

  // States cho phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5; // Số người dùng hiển thị trên 1 trang

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      const queryParams = new URLSearchParams();
      if (searchTerm) queryParams.append('search', searchTerm);
      if (filterVerification !== 'all') queryParams.append('verification', filterVerification);
      if (filterStatus !== 'all') queryParams.append('status', filterStatus);

      const response = await fetch(`http://localhost:5000/api/admin/users?${queryParams.toString()}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.status === 'success') {
        const mappedUsers = data.data.map(u => ({
          id: u.id,
          name: u.ho_ten,
          email: u.email,
          avatar: u.anh_dai_dien,
          kycStatus: u.kyc_status,
          kycId: u.kyc_id,
          soCccd: u.so_cccd,
          anhCccdTruoc: u.anh_cccd_truoc,
          anhCccdSau: u.anh_cccd_sau,
          lyDoTuChoi: u.ly_do_tu_choi,
          isLocked: u.trang_thai === 'BANNED',
          joinDate: new Date(u.ngay_tao).toLocaleDateString('vi-VN')
        }));
        setUsers(mappedUsers);
      }
    } catch (error) {
      console.error('Lỗi tải người dùng:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1); // Reset về trang 1 mỗi khi đổi bộ lọc
    const timeoutId = setTimeout(() => {
      fetchUsers();
    }, 300); // Debounce 300ms
    return () => clearTimeout(timeoutId);
  }, [searchTerm, filterVerification, filterStatus]);

  // Cắt mảng người dùng dựa theo phân trang
  const indexOfLastUser = currentPage * itemsPerPage;
  const indexOfFirstUser = indexOfLastUser - itemsPerPage;
  const currentUsers = users.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(users.length / itemsPerPage);

  // Gọi API khóa/mở khóa
  const toggleLock = async (userId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/users/${userId}/toggle-lock`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (data.status === 'success') {
        setUsers(users.map(u => u.id === userId ? { ...u, isLocked: data.data.trang_thai === 'BANNED' } : u));
        showToast(data.message, 'success');
      } else {
        showToast(data.message, 'error');
      }
    } catch (error) {
      console.error('Lỗi:', error);
      showToast('Đã xảy ra lỗi khi thực hiện thao tác!', 'error');
    }
  };

  // Gọi API duyệt KYC
  const handleReviewKYC = async (kycId, status, reason = '') => {
    if (!window.confirm(status === 'APPROVED' ? 'Bạn có chắc muốn Duyệt hồ sơ KYC này?' : 'Bạn có chắc muốn Từ chối hồ sơ KYC này?')) return;
    
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/users/kyc/${kycId}/review`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status, ly_do_tu_choi: reason })
      });
      const data = await response.json();
      
      if (data.status === 'success') {
        showToast(data.message, 'success');
        fetchUsers(); // Tải lại danh sách
        setSelectedUser(null); // Đóng modal
      } else {
        showToast(data.message, 'error');
      }
    } catch (error) {
      console.error('Lỗi duyệt KYC:', error);
      showToast('Đã xảy ra lỗi hệ thống khi duyệt KYC!', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800">Quản lý người dùng</h2>
          <p className="text-slate-500 text-sm mt-1">Quản lý danh sách tài khoản, xác thực và trạng thái hoạt động.</p>
        </div>
      </div>

      {/* Toolbar (Search & Filter) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative w-full md:w-96">
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm kiếm theo mã tài khoản, tên, email..." 
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
          />
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>
        
        <div className="flex gap-3 w-full md:w-auto">
          <select value={filterVerification} onChange={(e) => setFilterVerification(e.target.value)} className="flex-1 md:w-40 bg-slate-50 border border-slate-200 text-slate-600 text-sm rounded-xl px-4 py-2.5 font-medium outline-none focus:border-primary/50">
            <option value="all">Tất cả KYC</option>
            <option value="verified">Đã xác thực</option>
            <option value="pending">Chờ duyệt</option>
            <option value="unverified">Chưa xác thực</option>
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="flex-1 md:w-40 bg-slate-50 border border-slate-200 text-slate-600 text-sm rounded-xl px-4 py-2.5 font-medium outline-none focus:border-primary/50">
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Đang hoạt động</option>
            <option value="locked">Đã khóa</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50/50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                <th className="p-4 font-semibold w-32">Mã TK</th>
                <th className="p-4 font-semibold">Người dùng</th>
                <th className="p-4 font-semibold text-center">Xác thực KYC</th>
                <th className="p-4 font-semibold text-center">Trạng thái</th>
                <th className="p-4 font-semibold text-right">Thành viên từ</th>
                <th className="p-4 font-semibold text-center w-28">Hành động</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
              {currentUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="p-4">
                    <span className="font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-md text-xs">
                      {`TB-${user.id.toString().padStart(6, '0')}`}
                    </span>
                  </td>
                  
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-rose-100 border border-rose-200 flex items-center justify-center text-primary font-bold shrink-0 overflow-hidden">
                        {user.avatar ? (
                          <img src={user.avatar.startsWith('/') ? `http://localhost:5000${user.avatar}` : user.avatar} alt="avatar" className="w-full h-full object-cover" />
                        ) : (
                          user.name.charAt(0)
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-slate-800">{user.name}</div>
                        <div className="text-xs text-slate-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  
                  <td className="p-4 text-center">
                    {user.kycStatus === 'APPROVED' ? (
                      <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-600 border border-emerald-100 px-2.5 py-1 rounded-md text-xs font-bold">
                        <ShieldCheck size={14} /> Đã xác thực
                      </span>
                    ) : user.kycStatus === 'PENDING' ? (
                      <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-600 border border-amber-100 px-2.5 py-1 rounded-md text-xs font-bold">
                        <CheckCircle2 size={14} /> Chờ duyệt
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 bg-slate-50 text-slate-500 border border-slate-200 px-2.5 py-1 rounded-md text-xs font-bold">
                        <ShieldAlert size={14} /> Chưa xác thực
                      </span>
                    )}
                  </td>
                  
                  <td className="p-4 text-center">
                    {user.isLocked ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 border border-rose-100 w-max mx-auto">
                        <Lock size={12} /> Bị khóa
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 w-max mx-auto">
                        <CheckCircle2 size={12} /> Hoạt động
                      </span>
                    )}
                  </td>
                  
                  <td className="p-4 text-right text-slate-500 font-medium">
                    {user.joinDate}
                  </td>
                  
                  <td className="p-4">
                    <div className="flex items-center justify-center gap-2 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => setSelectedUser(user)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        title="Xem chi tiết"
                      >
                        <Eye size={18} />
                      </button>
                      <button 
                        onClick={() => toggleLock(user.id)}
                        className={`p-1.5 rounded-md transition-colors ${
                          user.isLocked 
                            ? 'text-rose-500 bg-rose-50 hover:bg-rose-100' 
                            : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                        }`}
                        title={user.isLocked ? "Mở khóa tài khoản" : "Khóa tài khoản"}
                      >
                        {user.isLocked ? <Unlock size={18} /> : <Lock size={18} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <Pagination 
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={users.length}
          itemsPerPage={itemsPerPage}
          onPageChange={(page) => setCurrentPage(page)}
        />
      </div>

      {/* Modal Chi Tiết Người Dùng */}
      {selectedUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[20px] shadow-2xl w-full max-w-md overflow-hidden flex flex-col transform transition-all max-h-[95vh]">
            
            <div className="h-1.5 w-full bg-gradient-to-r from-primary to-accent shrink-0"></div>
            
            <div className="flex items-center justify-between p-5 border-b border-slate-100 shrink-0">
              <h3 className="text-lg font-bold text-slate-800">Thông tin chi tiết</h3>
              <button 
                onClick={() => setSelectedUser(null)}
                className="text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-all p-1.5 rounded-full"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 flex flex-col items-center gap-4 overflow-y-auto custom-scrollbar">
              <div className="w-24 h-24 rounded-full bg-rose-100 border-4 border-white shadow-[0_4px_15px_-5px_rgba(225,29,72,0.4)] flex items-center justify-center text-primary font-bold text-3xl shrink-0 overflow-hidden">
                {selectedUser.avatar ? (
                  <img src={getImageUrl(selectedUser.avatar)} alt={selectedUser.name} className="w-full h-full object-cover" />
                ) : (
                  selectedUser.name.charAt(0)
                )}
              </div>
              <div className="text-center">
                <h4 className="text-2xl font-extrabold text-slate-800 tracking-tight">{selectedUser.name}</h4>
                <p className="text-slate-500 font-medium text-[15px]">{selectedUser.email}</p>
                <div className="mt-3 text-[13px] font-bold text-slate-600 bg-slate-100 border border-slate-200 inline-block px-3.5 py-1.5 rounded-full">
                  Mã TK: TB-{selectedUser.id.toString().padStart(6, '0')}
                </div>
              </div>
              
              <div className="w-full mt-3 space-y-4 border-t border-slate-100 pt-6">
                <div className="flex justify-between items-center text-[15px]">
                  <span className="text-slate-500 font-medium flex items-center gap-2"><CheckCircle2 size={16} /> Trạng thái HĐ:</span>
                  {selectedUser.isLocked ? (
                    <span className="text-rose-600 font-bold bg-rose-50 border border-rose-100 px-2.5 py-1 rounded-md flex items-center gap-1.5"><Lock size={14}/> Bị khóa</span>
                  ) : (
                    <span className="text-emerald-600 font-bold bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-md flex items-center gap-1.5"><CheckCircle2 size={14}/> Hoạt động</span>
                  )}
                </div>
                <div className="flex justify-between items-center text-[15px]">
                  <span className="text-slate-500 font-medium flex items-center gap-2"><ShieldCheck size={16} /> Xác thực KYC:</span>
                  {selectedUser.kycStatus === 'APPROVED' ? (
                    <span className="text-emerald-600 font-bold bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-md flex items-center gap-1.5"><ShieldCheck size={14}/> Đã xác thực</span>
                  ) : selectedUser.kycStatus === 'PENDING' ? (
                    <span className="text-amber-600 font-bold bg-amber-50 border border-amber-100 px-2.5 py-1 rounded-md flex items-center gap-1.5"><CheckCircle2 size={14}/> Chờ duyệt</span>
                  ) : (
                    <span className="text-slate-600 font-bold bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-md flex items-center gap-1.5"><ShieldAlert size={14}/> Chưa xác thực</span>
                  )}
                </div>
                <div className="flex justify-between items-center text-[15px]">
                  <span className="text-slate-500 font-medium flex items-center gap-2"><User size={16} /> Ngày tham gia:</span>
                  <span className="text-slate-800 font-bold">{selectedUser.joinDate}</span>
                </div>
              </div>

              {/* --- BỘ PHẬN XÉT DUYỆT KYC --- */}
              {selectedUser.kycId && selectedUser.kycStatus === 'PENDING' && (
                <div className="w-full mt-1 border-t border-slate-100 pt-5">
                  <h5 className="text-[15px] font-bold text-slate-800 mb-3 flex items-center gap-2">
                    <ShieldCheck className="text-primary" size={18} /> Xét duyệt hồ sơ KYC
                  </h5>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                    <div className="text-sm mb-3">
                      <span className="text-slate-500">Số CCCD/CMND: </span>
                      <span className="font-bold text-slate-800 bg-white px-2 py-1 rounded border border-slate-200 ml-1">{selectedUser.soCccd}</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div>
                        <span className="text-xs font-semibold text-slate-500 mb-1.5 block">Mặt trước</span>
                        <img 
                          src={getImageUrl(selectedUser.anhCccdTruoc)} 
                          alt="Mặt trước" 
                          className="w-full h-24 object-cover rounded-lg border border-slate-200 shadow-sm cursor-pointer hover:border-primary transition-colors" 
                          onClick={() => window.open(getImageUrl(selectedUser.anhCccdTruoc), '_blank')} 
                          title="Click để phóng to"
                        />
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-slate-500 mb-1.5 block">Mặt sau</span>
                        <img 
                          src={getImageUrl(selectedUser.anhCccdSau)} 
                          alt="Mặt sau" 
                          className="w-full h-24 object-cover rounded-lg border border-slate-200 shadow-sm cursor-pointer hover:primary transition-colors" 
                          onClick={() => window.open(getImageUrl(selectedUser.anhCccdSau), '_blank')}
                          title="Click để phóng to"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleReviewKYC(selectedUser.kycId, 'APPROVED')}
                        className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition-colors text-sm shadow-sm"
                      >
                        Duyệt hợp lệ
                      </button>
                      <button 
                        onClick={() => {
                          const reason = prompt('Vui lòng nhập lý do từ chối (VD: Hình mờ, Sai số CCCD...):');
                          if (reason) handleReviewKYC(selectedUser.kycId, 'REJECTED', reason);
                        }}
                        className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg transition-colors text-sm shadow-sm"
                      >
                        Từ chối
                      </button>
                    </div>
                  </div>
                </div>
              )}
              {/* --------------------------- */}
              
            </div>
            
            <div className="p-5 bg-slate-50/80 border-t border-slate-100 flex justify-end gap-3 rounded-b-[20px]">
              <button 
                onClick={() => setSelectedUser(null)}
                className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all text-sm shadow-sm"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default UsersManagement;
