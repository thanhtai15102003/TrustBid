import React, { useState } from 'react';
import { 
  LayoutDashboard, Users, Gavel, Layers, Settings, 
  Menu, Bell, Search, LogOut, ChevronLeft
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const AdminLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
  };

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
    { name: 'Người dùng', icon: Users, path: '/admin/users' },
    { name: 'Phiên đấu giá', icon: Gavel, path: '/admin/auctions' },
    { name: 'Danh mục', icon: Layers, path: '/admin/categories' },
    { name: 'Cài đặt', icon: Settings, path: '/admin/settings' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      
      {/* Sidebar Overlay (Mobile) */}
      {!isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(true)}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen bg-white border-r border-slate-200 z-50 transition-all duration-300 flex flex-col ${isSidebarOpen ? 'w-64' : '-translate-x-full lg:translate-x-0 lg:w-20'}`}>
        {/* Logo Area */}
        <div className="h-[70px] flex items-center justify-center border-b border-slate-100 relative px-4 shrink-0">
          <Link to="/" className="flex items-center gap-2 overflow-hidden w-full justify-center">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-500 to-rose-700 flex items-center justify-center text-white font-bold shrink-0 shadow-sm">
              T
            </div>
            {isSidebarOpen && (
              <span className="font-extrabold text-xl text-slate-800 tracking-tight whitespace-nowrap">
                Trust<span className="text-primary">Bid</span>
              </span>
            )}
          </Link>
          
          {/* Toggle button on Desktop */}
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-white border border-slate-200 rounded-full items-center justify-center text-slate-500 hover:text-primary hover:border-primary shadow-sm z-10 transition-colors"
          >
            <ChevronLeft size={14} className={`transition-transform ${!isSidebarOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 py-6 px-3 flex flex-col gap-1.5 overflow-y-auto">
          <div className={`text-xs font-semibold text-slate-400 mb-2 px-3 uppercase tracking-wider ${!isSidebarOpen && 'text-center'}`}>
            {isSidebarOpen ? 'Quản lý' : '•••'}
          </div>
          {menuItems.map((item) => {
            const isActive = location.pathname.includes(item.path);
            return (
              <Link 
                key={item.name} 
                to={item.path}
                title={item.name}
                className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all ${
                  isActive 
                  ? 'bg-rose-50 text-primary font-bold' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800 font-medium'
                } ${!isSidebarOpen && 'justify-center'}`}
              >
                <item.icon size={20} className={isActive ? 'text-primary' : 'text-slate-400'} strokeWidth={isActive ? 2.5 : 2} />
                {isSidebarOpen && <span className="whitespace-nowrap">{item.name}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Bottom Profile */}
        <div className="p-4 border-t border-slate-100 shrink-0">
          <button 
            onClick={handleLogout}
            className={`flex items-center gap-3 w-full p-2 rounded-xl text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-colors ${!isSidebarOpen && 'justify-center'}`}
          >
            <LogOut size={20} />
            {isSidebarOpen && <span className="font-bold text-sm whitespace-nowrap">Đăng xuất</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-[70px] bg-white border-b border-slate-200 flex items-center justify-between px-5 sticky top-0 z-30 shrink-0">
          <div className="flex items-center gap-4">
            <button 
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <h1 className="text-xl font-bold text-slate-800 hidden sm:block">Dashboard</h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block w-64">
              <input type="text" placeholder="Tìm kiếm..." className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all" />
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            </div>
            
            <button className="relative p-2 text-slate-500 hover:bg-slate-50 rounded-full transition-colors">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border border-white"></span>
            </button>

            <div className="flex items-center gap-2 pl-4 border-l border-slate-200">
              <div className="w-9 h-9 bg-primary-light border border-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
                A
              </div>
              <div className="hidden md:block text-sm">
                <div className="font-bold text-slate-800 leading-none mb-1">Admin</div>
                <div className="text-xs text-slate-500">Quản trị viên</div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-5 lg:p-8 overflow-y-auto bg-slate-50">
          {children}
        </main>
      </div>
      
    </div>
  );
};

export default AdminLayout;
