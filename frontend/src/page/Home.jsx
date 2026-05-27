import React from 'react';
import { Search, ChevronDown } from 'lucide-react';
import ProductCard from '../components/ProductCard';

// Mảng dữ liệu giả (Mock Data) để test giao diện
const mockProducts = [
  {
    id: 1,
    title: "Gỗ Đàn Hương",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ-sooIpN798xGHS7qJS09VSo9xYVmNRb4TSg&s",
    countdown: "55:09:48",
    price: "100.000",
    startTime: "03:58 - 9/1/2026"
  },
  {
    id: 2,
    title: "Xe Ô Tô Thể Thao MG5",
    image: "https://mgthanhxuan.com/wp-content/uploads/Mg5-STD-do1-e1668674767755.jpg",
    countdown: "59:12:48",
    price: "500.000",
    startTime: "08:01 - 9/1/2026"
  },
  {
    id: 3,
    title: "Xe Ô Tô Thể Thao MG5 (Đỏ)",
    image: "https://mgthanhxuan.com/wp-content/uploads/Mg5-STD-do1-e1668674767755.jpg",
    countdown: "12:00:00",
    price: "450.000",
    startTime: "10:00 - 10/1/2026"
  }
];

const Home = () => {
  return (
    <>
      {/* Thêm class "hero-section-wrapper" vào đây để lấy lưới nền */}
      <div className="hero-section-wrapper bg-[#fafafa] w-full pt-10 pb-8 relative border-b border-rose-50 overflow-hidden">
        <div className="max-w-[1200px] mx-auto px-5 relative z-10">
          <section className="flex flex-col lg:flex-row gap-5">
            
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
              <div className="hero-content bg-gradient-to-br from-rose-50/90 to-rose-100/60 p-6 md:p-7 rounded-2xl mt-7 border border-white/70 border-t-4 border-t-primary shadow-[0_8px_32px_0_rgba(225,29,72,0.08)] relative">
                <h1 className="text-3xl font-extrabold bg-gradient-to-r from-slate-800 to-primary-dark bg-clip-text text-transparent mb-2 tracking-tight relative z-10">Sàn đấu giá trực tuyến</h1>
                <p className="text-slate-500 text-sm max-w-md mb-5 relative z-10">Được xây dựng trên nền tảng minh bạch, dựa trên niềm tin</p>
                <button className="bg-accent hover:bg-accent-hover text-white px-6 py-2.5 rounded-lg font-bold shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 relative z-10">Bắt đầu ngay</button>
              </div>
            </div>

            {/* Right Banner - Thêm class "hero-side" vào đây để lấy luồng sáng chéo */}
            <div className="hero-side flex-[4] bg-gradient-to-br from-primary to-rose-800 rounded-2xl p-6 md:p-8 flex flex-col text-white shadow-[0_10px_40px_-10px_rgba(225,29,72,0.4)] border border-white/10 relative overflow-hidden">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/70 mb-2 relative z-10">TrustBid</span>
              <h2 className="text-[22px] font-extrabold mb-3 leading-snug relative z-10">Website đấu giá<br className="hidden md:block" />tốt nhất</h2>
              <p className="text-[13px] text-white/80 leading-relaxed mb-5 relative z-10">Theo dõi phiên đấu giá theo thời gian thực. Tham gia ngay các phiên sắp bắt đầu.</p>
              <button className="bg-white hover:bg-slate-50 text-primary w-full py-3 rounded-lg font-bold shadow-sm transition-all mt-auto hover:-translate-y-0.5 relative z-10">Xem phiên nổi bật</button>
            </div>

          </section>
        </div>
      </div>

      <main className="max-w-[1200px] mx-auto px-5">
        {/* Filter Section */}
        <section className="flex flex-col lg:flex-row justify-between items-start lg:items-end mt-8 md:mt-12 mb-6 gap-4 lg:gap-0">
          <div className="flex flex-col gap-4 w-full lg:w-auto">
            <button className="flex items-center gap-1.5 border border-slate-200 bg-white px-4 py-2 rounded-md text-sm font-medium hover:border-primary hover:text-primary transition-colors w-max">
              Tất Cả Danh Mục 
              <ChevronDown size={14} strokeWidth={2.5} />
            </button>
            <div className="flex flex-wrap gap-2.5">
              <button className="border border-slate-200 bg-white px-5 py-2 rounded-full text-sm font-semibold text-slate-500 hover:bg-slate-50 transition-colors">Hôm nay</button>
              <button className="border border-red-200 bg-primary-light px-5 py-2 rounded-full text-sm font-semibold text-primary">Tuần này</button>
              <button className="border border-slate-200 bg-white px-5 py-2 rounded-full text-sm font-semibold text-slate-500 hover:bg-slate-50 transition-colors">Tháng này</button>
            </div>
          </div>

          <div className="relative w-full lg:w-[280px]">
            <input type="text" placeholder="Tìm kiếm sản phẩm..." className="w-full py-3 pl-4 pr-10 border border-slate-200 rounded-lg text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all" />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} strokeWidth={2} />
          </div>
        </section>

        {/* Product Grid - Dùng CSS Grid chia từ 1 đến 5 cột theo kích thước màn hình */}
        <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-5 mb-16">
          {mockProducts.map((product) => (
            <ProductCard 
              key={product.id}
              image={product.image}
              title={product.title}
              countdown={product.countdown}
              price={product.price}
              startTime={product.startTime}
            />
          ))}
        </section>
      </main>
    </>
  );
};

export default Home;