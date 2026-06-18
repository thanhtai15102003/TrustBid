import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 border-t border-slate-800 pt-16 pb-8 mt-16">
      <div className="max-w-[1200px] mx-auto px-5">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 mb-12">
          
          {/* Cột 1: Giới thiệu */}
          <div className="space-y-4">
            <h3 className="text-[28px] font-extrabold text-white tracking-tight">TrustBid<span className="text-primary">.</span></h3>
            <p className="text-slate-400 text-sm leading-relaxed pr-4">
              Nền tảng đấu giá trực tuyến minh bạch, an toàn và uy tín hàng đầu. Nơi kết nối niềm đam mê sưu tầm và giá trị thực.
            </p>
            <div className="flex gap-3 pt-2">
              <a href="#" className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-primary hover:shadow-[0_0_15px_rgba(244,63,94,0.4)] hover:text-white transition-all hover:-translate-y-1">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-primary hover:shadow-[0_0_15px_rgba(244,63,94,0.4)] hover:text-white transition-all hover:-translate-y-1">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path></svg>
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-primary hover:shadow-[0_0_15px_rgba(244,63,94,0.4)] hover:text-white transition-all hover:-translate-y-1">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 hover:bg-primary hover:shadow-[0_0_15px_rgba(244,63,94,0.4)] hover:text-white transition-all hover:-translate-y-1">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
              </a>
            </div>
          </div>

          {/* Cột 2: Khám phá */}
          <div>
            <h4 className="font-bold text-white mb-5 uppercase text-sm tracking-wider">Khám phá</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-slate-400 hover:text-primary transition-colors text-sm font-medium">Phiên đấu giá đang diễn ra</a></li>
              <li><a href="#" className="text-slate-400 hover:text-primary transition-colors text-sm font-medium">Sản phẩm sắp lên sàn</a></li>
              <li><a href="/#categories-section" className="text-slate-400 hover:text-primary transition-colors text-sm font-medium">Danh mục tài sản</a></li>
              <li><a href="#" className="text-slate-400 hover:text-primary transition-colors text-sm font-medium">Top người đấu giá</a></li>
            </ul>
          </div>

          {/* Cột 3: Hỗ trợ */}
          <div>
            <h4 className="font-bold text-white mb-5 uppercase text-sm tracking-wider">Hỗ trợ</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-slate-400 hover:text-primary transition-colors text-sm font-medium">Trung tâm trợ giúp</a></li>
              <li><a href="#" className="text-slate-400 hover:text-primary transition-colors text-sm font-medium">Quy chế hoạt động</a></li>
              <li><a href="#" className="text-slate-400 hover:text-primary transition-colors text-sm font-medium">Chính sách bảo mật</a></li>
              <li><a href="#" className="text-slate-400 hover:text-primary transition-colors text-sm font-medium">Hướng dẫn xác minh KYC</a></li>
            </ul>
          </div>

          {/* Cột 4: Liên hệ */}
          <div>
            <h4 className="font-bold text-white mb-5 uppercase text-sm tracking-wider">Liên hệ</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 group">
                <div className="p-2 bg-primary/10 text-primary rounded-lg group-hover:bg-primary group-hover:text-white transition-colors">
                  <MapPin size={16} />
                </div>
                <span className="text-slate-400 text-sm leading-relaxed mt-0.5 group-hover:text-white transition-colors cursor-pointer">Đại học STU Công Nghệ Sài Gòn</span>
              </li>
              <li className="flex items-center gap-3 group">
                <div className="p-2 bg-primary/10 text-primary rounded-lg group-hover:bg-primary group-hover:text-white transition-colors">
                  <Phone size={16} />
                </div>
                <span className="text-slate-400 text-sm font-medium group-hover:text-white transition-colors cursor-pointer">1900 123 456</span>
              </li>
              <li className="flex items-center gap-3 group">
                <div className="p-2 bg-primary/10 text-primary rounded-lg group-hover:bg-primary group-hover:text-white transition-colors">
                  <Mail size={16} />
                </div>
                <span className="text-slate-400 text-sm font-medium group-hover:text-white transition-colors cursor-pointer">support@trustbid.vn</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom border & Copyright */}
        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-sm font-medium">
            © {new Date().getFullYear()} TrustBid. Bản quyền đã được bảo hộ.
          </p>
          <div className="flex gap-6">
            <a href="#" className="text-slate-400 hover:text-primary transition-colors text-sm font-medium">Điều khoản</a>
            <a href="#" className="text-slate-400 hover:text-primary transition-colors text-sm font-medium">Bảo mật</a>
            <a href="#" className="text-slate-400 hover:text-primary transition-colors text-sm font-medium">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
