import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ 
  currentPage, 
  totalPages, 
  totalItems, 
  itemsPerPage, 
  onPageChange 
}) => {
  // Không hiển thị phân trang nếu không có dữ liệu
  if (totalItems === 0) return (
    <div className="p-4 border-t border-slate-100 text-center text-sm text-slate-500 bg-white rounded-b-2xl">
      Không có dữ liệu để hiển thị.
    </div>
  );

  // Tính toán khoảng hiển thị (VD: 1 - 5 của 12)
  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  // Tạo mảng số trang để hiển thị
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Logic hiển thị dấu ... khi có quá nhiều trang
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
      }
    }
    return pages;
  };

  return (
    <div className="p-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500 bg-white rounded-b-2xl">
      <div>
        <span>
          Hiển thị <span className="font-bold text-slate-700">{startItem}</span> - <span className="font-bold text-slate-700">{endItem}</span> của <span className="font-bold text-slate-700">{totalItems}</span> mục
        </span>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center gap-1.5">
          {/* Nút Trước */}
          <button 
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`p-1.5 rounded-lg border transition-all flex items-center justify-center ${
              currentPage === 1 
                ? 'border-slate-100 text-slate-300 cursor-not-allowed bg-slate-50' 
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 shadow-sm'
            }`}
          >
            <ChevronLeft size={18} />
          </button>

          {/* Các nút số */}
          {getPageNumbers().map((page, index) => (
            page === '...' ? (
              <span key={`dots-${index}`} className="px-2 py-1 text-slate-400">...</span>
            ) : (
              <button
                key={page}
                onClick={() => onPageChange(page)}
                className={`min-w-[32px] h-8 flex items-center justify-center rounded-lg text-sm transition-all font-medium ${
                  currentPage === page
                    ? 'bg-primary text-white font-bold shadow-sm border border-primary'
                    : 'text-slate-600 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm'
                }`}
              >
                {page}
              </button>
            )
          ))}

          {/* Nút Sau */}
          <button 
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`p-1.5 rounded-lg border transition-all flex items-center justify-center ${
              currentPage === totalPages 
                ? 'border-slate-100 text-slate-300 cursor-not-allowed bg-slate-50' 
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300 shadow-sm'
            }`}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
};

export default Pagination;
