import React from 'react';
import { 
  DollarSign, Users, Gavel, Activity, 
  ArrowUpRight, ArrowDownRight, MoreVertical,
  CheckCircle2, Clock, XCircle
} from 'lucide-react';

const Dashboard = () => {
  // Mock Data
  const stats = [
    { title: 'Tổng doanh thu', value: '124,500,000đ', icon: DollarSign, trend: '+12.5%', isUp: true, color: 'bg-emerald-50 text-emerald-600' },
    { title: 'Người dùng mới', value: '1,245', icon: Users, trend: '+5.2%', isUp: true, color: 'bg-blue-50 text-blue-600' },
    { title: 'Phiên đấu giá', value: '342', icon: Gavel, trend: '-2.1%', isUp: false, color: 'bg-rose-50 text-rose-600' },
    { title: 'Lượt truy cập', value: '45,231', icon: Activity, trend: '+8.4%', isUp: true, color: 'bg-purple-50 text-purple-600' },
  ];

  const recentAuctions = [
    { id: '#1204', product: 'Đồng hồ Rolex Submariner', seller: 'Nguyễn Văn A', price: '250,000,000đ', status: 'pending' },
    { id: '#1203', product: 'Xe Mercedes C300', seller: 'Trần Thị B', price: '1,500,000,000đ', status: 'active' },
    { id: '#1202', product: 'Tượng Gỗ Trắc', seller: 'Lê Văn C', price: '45,000,000đ', status: 'completed' },
    { id: '#1201', product: 'Bức Tranh Sơn Mài', seller: 'Phạm Thị D', price: '12,000,000đ', status: 'rejected' },
  ];

  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending': return <span className="flex items-center gap-1 w-max text-xs font-semibold px-2.5 py-1 rounded-md bg-amber-50 text-amber-600 border border-amber-100"><Clock size={12}/> Chờ duyệt</span>;
      case 'active': return <span className="flex items-center gap-1 w-max text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-600 border border-emerald-100"><Activity size={12}/> Đang diễn ra</span>;
      case 'completed': return <span className="flex items-center gap-1 w-max text-xs font-semibold px-2.5 py-1 rounded-md bg-blue-50 text-blue-600 border border-blue-100"><CheckCircle2 size={12}/> Hoàn tất</span>;
      case 'rejected': return <span className="flex items-center gap-1 w-max text-xs font-semibold px-2.5 py-1 rounded-md bg-rose-50 text-rose-600 border border-rose-100"><XCircle size={12}/> Từ chối</span>;
      default: return null;
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800">Tổng quan hệ thống</h2>
          <p className="text-slate-500 text-sm mt-1">Theo dõi các chỉ số quan trọng của nền tảng trong hôm nay.</p>
        </div>
        <button className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg font-bold text-sm shadow-sm transition-all hover:-translate-y-0.5 whitespace-nowrap">
          Tải báo cáo
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                <stat.icon size={24} strokeWidth={2.5} />
              </div>
              <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${stat.isUp ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'}`}>
                {stat.isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                {stat.trend}
              </div>
            </div>
            <div>
              <h3 className="text-slate-500 text-sm font-semibold mb-1">{stat.title}</h3>
              <div className="text-2xl font-extrabold text-slate-800">{stat.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Chart Placeholder (Takes 2 columns on lg) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-3">
            <h3 className="text-lg font-bold text-slate-800">Biểu đồ doanh thu</h3>
            <select className="bg-slate-50 border border-slate-200 text-slate-600 text-sm rounded-lg px-3 py-1.5 font-medium outline-none w-full sm:w-auto">
              <option>7 ngày qua</option>
              <option>Tháng này</option>
              <option>Năm nay</option>
            </select>
          </div>
          {/* Placeholder for Chart */}
          <div className="h-[300px] w-full bg-slate-50 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 p-4 text-center">
            <Activity size={40} className="mb-3 text-slate-300" />
            <p className="text-sm font-medium">Khu vực hiển thị biểu đồ</p>
            <p className="text-xs text-slate-400 mt-1">(Tích hợp Chart.js hoặc Recharts sau)</p>
          </div>
        </div>

        {/* Right Side: Quick Action or System Status */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Thao tác nhanh</h3>
          <div className="space-y-3">
            <button className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-primary/30 hover:bg-rose-50 transition-colors group">
              <div className="flex items-center gap-3 text-slate-700 group-hover:text-primary">
                <div className="w-10 h-10 rounded-lg bg-slate-50 group-hover:bg-white flex items-center justify-center">
                  <Gavel size={18} />
                </div>
                <span className="font-semibold text-sm">Duyệt phiên đấu giá</span>
              </div>
              <span className="bg-rose-100 text-rose-600 text-xs font-bold px-2 py-1 rounded-md">12</span>
            </button>
            <button className="w-full flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-primary/30 hover:bg-rose-50 transition-colors group">
              <div className="flex items-center gap-3 text-slate-700 group-hover:text-primary">
                <div className="w-10 h-10 rounded-lg bg-slate-50 group-hover:bg-white flex items-center justify-center">
                  <Users size={18} />
                </div>
                <span className="font-semibold text-sm">Duyệt KYC</span>
              </div>
              <span className="bg-rose-100 text-rose-600 text-xs font-bold px-2 py-1 rounded-md">5</span>
            </button>
          </div>
        </div>

      </div>

      {/* Table Section */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-slate-800">Phiên đấu giá gần đây</h3>
          <button className="text-sm font-semibold text-primary hover:text-primary-hover transition-colors">Xem tất cả</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-50/50 text-slate-500 text-xs uppercase tracking-wider">
                <th className="p-4 font-semibold">Mã ID</th>
                <th className="p-4 font-semibold">Sản phẩm</th>
                <th className="p-4 font-semibold">Người đăng</th>
                <th className="p-4 font-semibold">Giá khởi điểm</th>
                <th className="p-4 font-semibold">Trạng thái</th>
                <th className="p-4 font-semibold text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
              {recentAuctions.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-4 font-semibold text-slate-700">{item.id}</td>
                  <td className="p-4 font-bold text-slate-800">{item.product}</td>
                  <td className="p-4 text-slate-600">{item.seller}</td>
                  <td className="p-4 font-bold text-rose-600">{item.price}</td>
                  <td className="p-4">{getStatusBadge(item.status)}</td>
                  <td className="p-4 text-center">
                    <button className="p-1.5 text-slate-400 hover:text-primary hover:bg-rose-50 rounded-md transition-colors">
                      <MoreVertical size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
