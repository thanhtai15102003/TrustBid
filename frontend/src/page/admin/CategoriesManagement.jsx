import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit2, XCircle } from 'lucide-react';
import { useToast } from '../../common/ToastContext';
import Pagination from '../../common/Pagination';

const CategoriesManagement = () => {
  const { showToast } = useToast();
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Trạng thái Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' (thêm) hoặc 'edit' (sửa)
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categoryName, setCategoryName] = useState('');

  // Trạng thái Phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Lấy dữ liệu từ Backend
  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/admin/categories', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.status === 'success') {
        setCategories(data.data);
      }
    } catch (error) {
      console.error('Lỗi khi tải danh mục:', error);
      showToast('Không thể tải danh sách danh mục!', 'error');
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Sửa lỗi phân trang: Reset về trang 1 khi tìm kiếm
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Bật/tắt trạng thái hoạt động (Dạng nút gạt Toggle)
  const handleToggleStatus = async (id) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/admin/categories/${id}/toggle-status`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.status === 'success') {
        fetchCategories(); // Reload lại bảng
        showToast(data.message, 'success');
      } else {
        showToast(data.message, 'error');
      }
    } catch (error) {
      showToast('Đã xảy ra lỗi khi đổi trạng thái!', 'error');
    }
  };

  // Submit Modal (Xử lý lưu khi Thêm mới hoặc Cập nhật)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!categoryName.trim()) {
      return showToast('Vui lòng nhập tên danh mục!', 'warning');
    }

    try {
      const token = localStorage.getItem('token');
      // Dựa vào chế độ (add/edit) để chọn URL và Method phù hợp
      const url = modalMode === 'add' 
        ? 'http://localhost:5000/api/admin/categories' 
        : `http://localhost:5000/api/admin/categories/${selectedCategory.id}`;
      
      const method = modalMode === 'add' ? 'POST' : 'PUT';

      const response = await fetch(url, {
        method,
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ ten_danh_muc: categoryName })
      });
      
      const data = await response.json();
      if (data.status === 'success') {
        fetchCategories();
        showToast(data.message, 'success');
        closeModal();
      } else {
        showToast(data.message, 'error');
      }
    } catch (error) {
      showToast('Đã xảy ra lỗi kết nối!', 'error');
    }
  };

  // Mở modal dạng Thêm mới
  const openAddModal = () => {
    setModalMode('add');
    setCategoryName('');
    setIsModalOpen(true);
  };

  // Mở modal dạng Sửa
  const openEditModal = (cat) => {
    setModalMode('edit');
    setSelectedCategory(cat);
    setCategoryName(cat.ten_danh_muc);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedCategory(null);
    setCategoryName('');
  };

  // Lọc tìm kiếm và phân trang
  const filteredCategories = categories.filter(c => 
    c.ten_danh_muc.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.duong_dan_slug.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentCategories = filteredCategories.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Tiêu đề trang */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-800">Quản lý Danh mục</h2>
          <p className="text-slate-500 text-sm mt-1">Thiết lập các nhóm tài sản để phân loại trên website.</p>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-primary hover:bg-primary-hover text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow-sm transition-all hover:-translate-y-0.5 flex items-center gap-2 w-max"
        >
          <Plus size={18} /> Thêm Danh mục
        </button>
      </div>

      {/* Thanh tìm kiếm */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)]">
        <div className="relative w-full md:w-96">
          <input 
            type="text" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm kiếm theo tên hoặc slug..." 
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all"
          />
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>
      </div>

      {/* Bảng dữ liệu */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-slate-50/50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                <th className="p-4 font-semibold w-32">Mã DM</th>
                <th className="p-4 font-semibold">Tên danh mục</th>
                <th className="p-4 font-semibold">Đường dẫn (Slug)</th>
                <th className="p-4 font-semibold text-center w-40">Trạng thái</th>
                <th className="p-4 font-semibold text-center w-28">Hành động</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100">
              {currentCategories.map((cat) => (
                <tr key={cat.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="p-4">
                    {/* Hiển thị mã đẹp (VD: DM-001) */}
                    <span className="font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded-md text-xs border border-slate-200">
                      DM-{cat.id.toString().padStart(3, '0')}
                    </span>
                  </td>
                  <td className="p-4 font-bold text-slate-800 text-[15px]">{cat.ten_danh_muc}</td>
                  <td className="p-4 text-slate-500 font-medium tracking-wide">/{cat.duong_dan_slug}</td>
                  <td className="p-4 text-center">
                    {/* Nút Toggle Switch */}
                    <button 
                      onClick={() => handleToggleStatus(cat.id)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary/20 ${cat.trang_thai_hoat_dong ? 'bg-emerald-500' : 'bg-slate-300'}`}
                      title={cat.trang_thai_hoat_dong ? 'Đang bật - Nhấp để tắt' : 'Đang tắt - Nhấp để bật'}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${cat.trang_thai_hoat_dong ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-center gap-2 lg:opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => openEditModal(cat)}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        title="Sửa tên danh mục"
                      >
                        <Edit2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {currentCategories.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-10 text-center text-slate-500 text-[15px]">Không tìm thấy danh mục nào.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        
        <Pagination 
          currentPage={currentPage} 
          totalPages={totalPages} 
          totalItems={filteredCategories.length}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage} 
        />
      </div>

      {/* Popup Modal Thêm/Sửa */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-[20px] shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-800">
                {modalMode === 'add' ? 'Thêm danh mục mới' : 'Sửa tên danh mục'}
              </h3>
              <button onClick={closeModal} className="text-slate-400 hover:text-rose-600 transition-colors p-1 rounded-full hover:bg-rose-50">
                <XCircle size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-[13px] font-bold text-slate-700 mb-2 uppercase tracking-wide">Tên danh mục</label>
                <input 
                  type="text" 
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="Ví dụ: Điện thoại, Đồng hồ..." 
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-primary outline-none transition-all text-[15px] font-medium text-slate-800"
                  autoFocus
                />
                <p className="text-xs text-slate-400 mt-2">
                  Đường dẫn (slug) sẽ tự động được tạo dựa trên tên bạn nhập.
                </p>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
                <button type="button" onClick={closeModal} className="px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold rounded-xl transition-colors text-sm">
                  Hủy bỏ
                </button>
                <button type="submit" className="px-5 py-2.5 bg-primary hover:bg-primary-hover text-white font-bold rounded-xl transition-colors text-sm shadow-sm">
                  {modalMode === 'add' ? 'Tạo mới' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoriesManagement;
