import React from 'react';
import { Search, ChevronDown, Smartphone, Gem, Watch, Briefcase, Palette, Car, LayoutGrid, Timer } from 'lucide-react';
import ProductCard from '../../components/user/ProductCard';

// Mảng Danh mục giả để thiết kế UI
const mockCategories = [
  { id: 1, name: 'Điện thoại & IT', icon: Smartphone, count: 124 },
  { id: 2, name: 'Đồ cổ & Sưu tầm', icon: Gem, count: 56 },
  { id: 3, name: 'Đồng hồ & Trang sức', icon: Watch, count: 89 },
  { id: 4, name: 'Thời trang Auth', icon: Briefcase, count: 42 },
  { id: 5, name: 'Nghệ thuật', icon: Palette, count: 18 },
  { id: 6, name: 'Xe cộ', icon: Car, count: 12 },
  { id: 7, name: 'Khác', icon: LayoutGrid, count: 205 },
];

// Mảng dữ liệu giả (Mock Data) để test giao diện
const mockProducts = [
  {
    id: 1,
    title: "Gỗ Đàn Hương",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-sooIpN798xGHS7qJS09VSo9xYVmNRb4TSg&s",
    countdown: "55:09:48",
    price: "100.000",
    startTime: "03:58 - 9/1/2026",
    bidsCount: 15
  },
  {
    id: 2,
    title: "Xe Ô Tô Thể Thao MG5",
    image: "https://mgthanhxuan.com/wp-content/uploads/Mg5-STD-do1-e1668674767755.jpg",
    countdown: "59:12:48",
    price: "500.000",
    startTime: "08:01 - 9/1/2026",
    bidsCount: 42
  },
  {
    id: 3,
    title: "Xe Ô Tô Thể Thao MG5 (Đỏ)",
    image: "https://mgthanhxuan.com/wp-content/uploads/Mg5-STD-do1-e1668674767755.jpg",
    countdown: "12:00:00",
    price: "450.000",
    startTime: "10:00 - 10/1/2026",
    bidsCount: 8
  },
  {
    id: 4,
    title: "Xe Ô Tô Thể Thao MG5 (Đỏ)",
    image: "https://mgthanhxuan.com/wp-content/uploads/Mg5-STD-do1-e1668674767755.jpg",
    countdown: "12:00:00",
    price: "450.000",
    startTime: "10:00 - 10/1/2026",
  }
];

const Home = () => {
  return (
    <>
      {/* Thêm class "hero-section-wrapper" vào đây để lấy lưới nền */}
      <div className="hero-section-wrapper bg-[#fafafa] w-full min-h-[calc(100vh-70px)] flex items-center py-10 relative border-b border-rose-50 overflow-hidden">
        <div className="max-w-[1200px] w-full mx-auto px-5 relative z-10">
          <section className="flex flex-col lg:flex-row gap-5 min-h-[460px]">
            
            {/* Left Banner */}
            <div className="flex-[6] bg-white/70 backdrop-blur-md rounded-2xl p-6 md:p-8 flex flex-col justify-between border border-white shadow-[0_10px_40px_-10px_rgba(225,29,72,0.12)]">
              <div className="flex flex-col-reverse md:flex-row justify-between items-start gap-4 md:gap-0">
                <div className="flex flex-wrap gap-2.5">
                  <span className="text-xs font-semibold px-3.5 py-1.5 rounded-full border border-primary/30 text-primary bg-primary-light">An Toàn</span>
                  <span className="text-xs font-semibold px-3.5 py-1.5 rounded-full border border-slate-200 text-slate-500 bg-white/90">Minh Bạch</span>
                  <span className="text-xs font-semibold px-3.5 py-1.5 rounded-full border border-slate-200 text-slate-500 bg-white/90">Tiện lợi</span>
                </div>
                
                {/* Thêm class "status-tag" vào đây để lấy nhịp đập và 2 ngôi sao */}
                <div className="status-tag bg-rose-50 px-4 py-2 rounded-full text-xs font-semibold text-rose-600 border border-rose-200/50 flex items-center gap-1 relative">
                  ĐANG CÓ <strong className="text-primary-hover text-sm font-extrabold">{mockProducts.length}</strong> PHIÊN
                </div>
              </div>
              
              {/* Thêm class "hero-content" vào đây để lấy bầy sao chớp tắt */}
              <div className="hero-content bg-gradient-to-br from-rose-50/90 to-rose-100/60 p-6 md:p-10 rounded-2xl mt-7 border border-white/70 border-t-4 border-t-primary shadow-[0_8px_32px_0_rgba(225,29,72,0.08)] relative grow flex flex-col justify-center items-start">
                <h1 className="text-3xl md:text-4xl lg:text-[42px] font-extrabold bg-gradient-to-r from-slate-800 to-primary-dark bg-clip-text text-transparent mb-4 tracking-tight relative z-10 leading-tight">Sàn đấu giá trực tuyến</h1>
                <p className="text-slate-500 text-[15px] max-w-md mb-8 relative z-10">Được xây dựng trên nền tảng minh bạch, dựa trên niềm tin. Nơi kết nối những nhà sưu tầm đích thực.</p>
                <button className="bg-accent hover:bg-accent-hover text-white px-8 py-3.5 rounded-xl text-[15px] font-bold shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 relative z-10">Bắt đầu ngay</button>
              </div>
            </div>

            {/* Right Banner - Thêm class "hero-side" vào đây để lấy luồng sáng chéo */}
            <div className="hero-side flex-[4] bg-gradient-to-br from-primary to-rose-800 rounded-2xl p-6 md:p-10 flex flex-col justify-center text-white shadow-[0_10px_40px_-10px_rgba(225,29,72,0.4)] border border-white/10 relative overflow-hidden">
              <span className="text-sm font-bold uppercase tracking-widest text-white/70 mb-3 relative z-10">TrustBid</span>
              <h2 className="text-3xl md:text-[34px] font-extrabold mb-5 leading-snug relative z-10 tracking-tight">Website đấu giá<br className="hidden md:block" />tốt nhất</h2>
              <p className="text-[15px] text-white/80 leading-relaxed mb-10 relative z-10 font-medium">Theo dõi phiên đấu giá theo thời gian thực. Tham gia ngay các phiên sắp bắt đầu.</p>
              <button className="bg-white hover:bg-slate-50 text-primary w-full py-4 rounded-xl text-[15px] font-bold shadow-sm transition-all mt-auto hover:-translate-y-0.5 relative z-10">Xem phiên nổi bật</button>
            </div>

          </section>
        </div>
      </div>

      {/* Danh mục tài sản */}
      <section id="categories-section" className="max-w-[1200px] mx-auto px-5 mt-12 scroll-mt-24">
        <div className="flex justify-between items-end mb-6">
          <h2 className="text-[26px] font-extrabold text-slate-800 tracking-tight">Khám Phá Theo Danh Mục</h2>
          <a href="#" className="text-primary hover:text-primary-hover font-bold text-[15px] mb-1 hover:underline transition-all">Xem tất cả</a>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {mockCategories.map(cat => (
            <div key={cat.id} className="bg-white border border-slate-100 rounded-2xl p-6 flex flex-col items-center justify-center text-center shadow-[0_4px_20px_-10px_rgba(0,0,0,0.03)] hover:border-rose-100 hover:shadow-[0_8px_30px_-10px_rgba(225,29,72,0.15)] hover:-translate-y-1 transition-all cursor-pointer group">
              <div className="w-14 h-14 bg-rose-50 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary transition-colors border border-rose-100 group-hover:border-primary">
                <cat.icon size={26} className="text-primary group-hover:text-white transition-colors" strokeWidth={1.5} />
              </div>
              <h3 className="font-bold text-slate-800 group-hover:text-primary transition-colors text-[15px] mb-1.5">{cat.name}</h3>
              <p className="text-[13px] text-slate-500 font-medium">{cat.count} sản phẩm</p>
            </div>
          ))}
        </div>
      </section>

      {/* Khu vực Phiên Đấu Giá Sắp Kết Thúc */}
      <div className="bg-rose-50/50 py-12 mt-12 border-t border-rose-100">
        <main className="max-w-[1200px] mx-auto px-5">
          {/* Section Heading */}
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-[26px] font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
              Phiên Đấu Giá Sắp Kết Thúc
              <Timer className="text-primary animate-pulse" size={28} strokeWidth={2.5} />
            </h2>
            <a href="#" className="text-primary hover:text-primary-hover font-bold text-[15px] hover:underline transition-all">Xem tất cả</a>
          </div>

          {/* Product Grid - Dùng CSS Grid chia từ 1 đến 4 cột theo kích thước màn hình */}
          <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {mockProducts.map((product) => (
              <ProductCard 
                key={product.id}
                image={product.image}
                title={product.title}
                countdown={product.countdown}
                price={product.price}
                startTime={product.startTime}
                bidsCount={product.bidsCount}
              />
            ))}
          </section>
        </main>
      </div>
    </>
  );
};

export default Home;