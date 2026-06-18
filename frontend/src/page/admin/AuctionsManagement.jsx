import React, { useState, useEffect } from 'react';
import { 
  Search, Filter, Eye, RefreshCw,
  MoreVertical, Calendar, Gavel, AlertCircle, CheckCircle2, Clock
} from 'lucide-react';
import axios from 'axios';
import Pagination from '../../common/Pagination';

const AuctionsManagement = () => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshingId, setRefreshingId] = useState(null);
  const itemsPerPage = 5;

  const fetchAuctions = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/admin/auctions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.status === 'success') {
        setAuctions(response.data.data);
      } else {
        setError(response.data.message);
      }
    } catch (err) {
      console.error('Lỗi tải phiên đấu giá:', err);
      setError('Không thể tải danh sách phiên đấu giá');
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshPrice = async (auctionId) => {
    setRefreshingId(auctionId);
    try {
      const token = localStorage.getItem('token');
      // Fetch chỉ đúng 1 phiên đấu giá mà user bấm vào
      const response = await axios.get(`http://localhost:5000/api/admin/auctions/${auctionId}/price`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.status === 'success') {
        const { gia_hien_tai, trang_thai } = response.data.data;
        // Chỉ cập nhật giá và trạng thái cho đúng cái dòng đang bấm
        setAuctions(prevAuctions => 
          prevAuctions.map(auction => 
            auction.id === auctionId 
              ? { ...auction, gia_hien_tai, trang_thai } 
              : auction
          )
        );
      }
    } catch (err) {
      console.error('Lỗi khi làm mới giá:', err);
    } finally {
      setTimeout(() => setRefreshingId(null), 600); // Đợi 600ms để user kịp nhìn thấy hiệu ứng quay
    }
  };

  useEffect(() => {
    fetchAuctions();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-600 text-xs font-semibold border border-amber-200"><Clock size={12}/> Chờ duyệt</span>;
      case 'ACTIVE':
        return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-semibold border border-emerald-200"><CheckCircle2 size={12}/> Đang diễn ra</span>;
      case 'ENDED':
        return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold border border-slate-200"><Gavel size={12}/> Đã kết thúc</span>;
      case 'REJECTED':
        return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-xs font-semibold border border-rose-200"><AlertCircle size={12}/> Từ chối</span>;
      default:
        return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold border border-slate-200">{status}</span>;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    });
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN').format(price || 0) + ' Coin';
  };

  const filteredAuctions = auctions.filter(auction => {
    const matchesSearch = auction.tieu_de.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          auction.id.toString().includes(searchTerm) ||
                          auction.ho_ten?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || auction.trang_thai === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredAuctions.length / itemsPerPage);
  const currentAuctions = filteredAuctions.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Quản lý Phiên đấu giá</h1>
          <p className="text-slate-500 text-sm mt-1">Quản lý, theo dõi và duyệt các phiên đấu giá trên hệ thống.</p>
        </div>
        <div className="flex gap-3 w-full sm:w-auto">
          <button 
            onClick={fetchAuctions}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg font-medium hover:bg-slate-50 transition-colors shadow-sm whitespace-nowrap"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Làm mới
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <input 
            type="text" 
            placeholder="Tìm kiếm theo mã phiên, tên sản phẩm, người đăng..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
          />
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative w-full md:w-48">
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all appearance-none font-medium text-slate-700"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="PENDING">Chờ duyệt</option>
              <option value="ACTIVE">Đang diễn ra</option>
              <option value="ENDED">Đã kết thúc</option>
              <option value="REJECTED">Từ chối</option>
            </select>
            <Filter size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-600 p-4 rounded-xl flex items-center gap-3">
          <AlertCircle size={20} />
          <p className="font-medium text-sm">{error}</p>
        </div>
      )}

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200">
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider w-28">Mã phiên</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Sản phẩm</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Hình ảnh</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Người đăng</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Thời gian (Bắt đầu - Kết thúc)</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Mức giá</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Trạng thái</th>
                <th className="p-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-slate-500">Đang tải dữ liệu...</td>
                </tr>
              ) : filteredAuctions.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-slate-500">
                    <div className="flex flex-col items-center justify-center">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-3">
                        <Gavel size={24} className="text-slate-400" />
                      </div>
                      <p className="font-medium">Không tìm thấy phiên đấu giá nào</p>
                    </div>
                  </td>
                </tr>
              ) : (
                currentAuctions.map(auction => (
                  <tr key={auction.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="p-4">
                      <span className="font-bold text-slate-700 bg-slate-100 px-2.5 py-1.5 rounded-md text-xs border border-slate-200 whitespace-nowrap">
                        MP-{String(auction.id).padStart(3, '0')}
                      </span>
                    </td>
                    
                    <td className="p-4">
                      <div className="font-bold text-slate-800 text-sm max-w-[200px] line-clamp-2" title={auction.tieu_de}>
                        {auction.tieu_de}
                      </div>
                    </td>
                    
                    <td className="p-4">
                      <div className="flex justify-center">
                        <div className="w-14 h-14 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                          {auction.hinh_anh ? (
                            <img 
                              src={auction.hinh_anh.startsWith('http') ? auction.hinh_anh : `http://localhost:5000/${auction.hinh_anh.replace(/\\/g, '/')}`} 
                              alt={auction.tieu_de} 
                              className="w-full h-full object-cover" 
                              onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/150?text=No+Image'; }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                              <Gavel size={20} />
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    
                    <td className="p-4">
                      <div>
                        <div className="font-semibold text-sm text-slate-800">{auction.ho_ten || 'Không xác định'}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{auction.email}</div>
                      </div>
                    </td>
                    
                    <td className="p-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs text-slate-600">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                          BĐ: <span className="font-medium">{formatDate(auction.thoi_gian_bat_dau)}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-slate-600">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
                          KT: <span className="font-medium">{formatDate(auction.thoi_gian_ket_thuc)}</span>
                        </div>
                      </div>
                    </td>
                    
                    <td className="p-4">
                      <div className="space-y-1">
                        <div className="text-xs text-slate-500">
                          Khởi điểm: <span className="font-semibold text-slate-700">{formatPrice(auction.gia_khoi_diem)}</span>
                        </div>
                        <div className="text-sm font-bold text-primary flex items-center gap-1.5 mt-1">
                          <span className="text-xs text-slate-500 font-normal">Hiện tại:</span> {formatPrice(auction.gia_hien_tai)}
                          <button 
                            onClick={() => handleRefreshPrice(auction.id)}
                            title="Làm mới giá" 
                            className={`text-slate-400 transition-colors ${refreshingId === auction.id ? 'animate-spin text-primary' : 'hover:text-primary hover:rotate-180 duration-300'}`}
                          >
                            <RefreshCw size={14} />
                          </button>
                        </div>
                      </div>
                    </td>
                    
                    <td className="p-4 text-center">
                      <div className="flex justify-center">
                        {getStatusBadge(auction.trang_thai)}
                      </div>
                    </td>
                    
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          className="p-2 text-slate-400 hover:text-primary hover:bg-rose-50 rounded-lg transition-colors"
                          title="Xem chi tiết"
                        >
                          <Eye size={18} />
                        </button>
                        <button 
                          className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors md:hidden"
                        >
                          <MoreVertical size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        {filteredAuctions.length > 0 && (
          <Pagination 
            currentPage={currentPage} 
            totalPages={totalPages} 
            totalItems={filteredAuctions.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage} 
          />
        )}
      </div>
      
    </div>
  );
};

export default AuctionsManagement;
