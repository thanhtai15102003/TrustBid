import React from 'react';
import { Clock, Gavel } from 'lucide-react';

const ProductCard = ({ image, countdown, title, price, startTime, bidsCount = 0 }) => {
  return (
    <article className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col group">
      {/* Image & Tag */}
      <div className="relative w-full h-[160px] overflow-hidden">
        <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        
        {/* Countdown Tag */}
        <div className="absolute top-3 right-3 bg-red-800/85 backdrop-blur-sm text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border border-white/20 shadow-sm">
          <Clock size={14} strokeWidth={2.5} />
          <span>{countdown}</span>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-4 flex flex-col grow">
        <h3 className="text-[15px] font-bold text-slate-800 mb-3 truncate">{title}</h3>
        
        <div className="flex flex-col gap-1.5 mb-4 grow">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">Giá khởi điểm:</span>
            <span className="font-bold text-slate-800">{price} coin</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">Dự kiến kết thúc:</span>
            <span className="font-bold text-slate-800">{startTime}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-500 font-medium">Lượt ra giá:</span>
            <span className="font-bold text-primary">{bidsCount} lượt</span>
          </div>
        </div>
        
        <button className="w-full bg-accent hover:bg-accent-hover text-white py-2.5 rounded-lg font-bold text-[13px] tracking-wide transition-all hover:shadow-[0_4px_12px_rgba(244,63,94,0.3)] hover:-translate-y-0.5 flex items-center justify-center gap-2 group/btn">
          <Gavel size={16} strokeWidth={2.5} className="group-hover/btn:-rotate-12 transition-transform duration-300" />
          RA GIÁ NGAY
        </button>
      </div>
    </article>
  );
};

export default ProductCard;