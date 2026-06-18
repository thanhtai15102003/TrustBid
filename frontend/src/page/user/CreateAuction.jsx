import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  UploadCloud, X, Cpu, Plus, 
  Tag, Clock, Calendar, DollarSign, Coins,
  Info
} from 'lucide-react';
import { useToast } from '../../common/ToastContext';

const CreateAuction = () => {
  const navigate = useNavigate();
  const { success, error: toastError, info } = useToast();

  // Khởi tạo state cho form
  const [formData, setFormData] = useState({
    tieu_de: '',
    ma_danh_muc: '1',
    mo_ta: '',
    gia_khoi_diem: '',
    buoc_gia: '',
    thoi_gian_bat_dau: '',
    thoi_gian_ket_thuc: ''
  });

  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [timeError, setTimeError] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [categories, setCategories] = useState([]);

  // Lấy thời gian tối thiểu cho thời gian bắt đầu (Hiện tại + 24h)
  const getMinStartTime = () => {
    const minTime = new Date();
    minTime.setHours(minTime.getHours() + 24);
    return minTime.toISOString().slice(0, 16);
  };

  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      thoi_gian_bat_dau: getMinStartTime()
    }));

    // Lấy danh mục từ Database
    const fetchCategories = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/categories');
        const result = await response.json();
        if (response.ok && result.data) {
          setCategories(result.data);
          if (result.data.length > 0) {
            setFormData(prev => ({ ...prev, ma_danh_muc: result.data[0].id.toString() }));
          }
        }
      } catch (error) {
        console.error('Lỗi khi tải danh mục:', error);
      }
    };

    fetchCategories();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });

    if (name === 'thoi_gian_bat_dau') {
      const selectedTime = new Date(value);
      const minTime = new Date();
      minTime.setHours(minTime.getHours() + 24);

      if (selectedTime < minTime) {
        setTimeError('Vui lòng chọn thời gian bắt đầu cách hiện tại tối thiểu 24h để hệ thống kiểm duyệt.');
      } else {
        setTimeError('');
      }
    }
    
    if (name === 'thoi_gian_ket_thuc' && formData.thoi_gian_bat_dau) {
        const startTime = new Date(formData.thoi_gian_bat_dau);
        const endTime = new Date(value);
        if (endTime <= startTime) {
             setTimeError('Thời gian kết thúc phải diễn ra sau thời gian bắt đầu.');
        } else {
             setTimeError('');
        }
    }
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    
    if (images.length + files.length > 5) {
      alert('Bạn chỉ có thể tải lên tối đa 5 ảnh!');
      return;
    }

    setImages([...images, ...files]);
    const newPreviews = files.map(file => URL.createObjectURL(file));
    setImagePreviews([...imagePreviews, ...newPreviews]);
  };

  const removeImage = (index) => {
    const updatedImages = [...images];
    updatedImages.splice(index, 1);
    setImages(updatedImages);

    const updatedPreviews = [...imagePreviews];
    URL.revokeObjectURL(updatedPreviews[index]);
    updatedPreviews.splice(index, 1);
    setImagePreviews(updatedPreviews);
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  // ... (giữ nguyên các state và hook khác)

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (timeError) {
      toastError('Vui lòng kiểm tra lại thời gian!');
      return;
    }
    if (images.length === 0) {
      toastError('Vui lòng thêm ít nhất 1 ảnh sản phẩm!');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // 1. Khởi tạo FormData để gửi cả chữ và file ảnh
      const submitData = new FormData();
      submitData.append('tieu_de', formData.tieu_de);
      submitData.append('ma_danh_muc', formData.ma_danh_muc);
      submitData.append('mo_ta', formData.mo_ta);
      submitData.append('gia_khoi_diem', formData.gia_khoi_diem);
      submitData.append('buoc_gia', formData.buoc_gia);
      submitData.append('thoi_gian_bat_dau', formData.thoi_gian_bat_dau);
      submitData.append('thoi_gian_ket_thuc', formData.thoi_gian_ket_thuc);

      // Gắn tất cả các ảnh vào key 'images' (Backend đang dùng uploadAuction.array('images', 5))
      for (let i = 0; i < images.length; i++) {
        submitData.append('images', images[i]);
      }

      // 2. Lấy token
      const token = localStorage.getItem('token');
      if (!token) {
        toastError('Vui lòng đăng nhập trước khi tạo phiên đấu giá!');
        setIsSubmitting(false);
        return;
      }

      // 3. Gửi Request lên Backend
      const response = await fetch('http://localhost:5000/api/user/auction/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: submitData
      });

      const result = await response.json();

      if (response.ok) {
        success('Tạo phiên đấu giá thành công! Sản phẩm của bạn đang chờ Admin phê duyệt.');
        // Chuyển hướng người dùng về trang chủ hoặc trang quản lý tài khoản
        navigate('/account'); 
      } else {
        // Hiển thị lỗi từ Backend (Ví dụ: Lỗi KYC, lỗi danh mục...)
        toastError(`Lỗi: ${result.message}`);
      }
    } catch (error) {
      console.error('Lỗi khi submit:', error);
      toastError('Không thể kết nối đến máy chủ. Vui lòng thử lại sau.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAISuggest = async () => {
    if (images.length === 0) return;
    setIsAiLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('image', images[0]); // Chỉ lấy ảnh đầu tiên (ảnh bìa) để AI phân tích cho tiết kiệm

      const token = localStorage.getItem('token'); // Lấy token từ localStorage (hoặc theo cách lưu của bạn)
      
      const response = await fetch('http://localhost:5000/api/user/ai/suggest', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const result = await response.json();

      if (!response.ok) {
        // Xử lý lỗi (Đặc biệt là lỗi 403 hết lượt dùng)
        toastError(result.message || 'Lỗi khi gọi AI');
        return;
      }

      // Điền data AI trả về vào Form
      const aiData = result.data;
      setFormData(prev => ({
          ...prev,
          tieu_de: aiData.tieu_de || prev.tieu_de,
          mo_ta: aiData.mo_ta || prev.mo_ta,
          ma_danh_muc: aiData.ma_danh_muc || prev.ma_danh_muc,
          gia_khoi_diem: aiData.gia_khoi_diem || prev.gia_khoi_diem,
          buoc_gia: aiData.buoc_gia || prev.buoc_gia
      }));

      success(`AI đã phân tích xong! Bạn còn ${result.usageLeft} lượt dùng AI miễn phí trong hôm nay.`);

    } catch (error) {
      console.error('Lỗi khi gọi AI:', error);
      toastError('Đã xảy ra lỗi khi kết nối tới máy chủ AI.');
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        
        {/* Header Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Đăng Phiên Đấu Giá</h1>
          <p className="text-gray-500 mt-2 text-sm">
            Vui lòng điền đầy đủ và chính xác thông tin sản phẩm để hệ thống kiểm duyệt.
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <form onSubmit={handleSubmit} className="p-6 md:p-8">
            
            {/* 1. Hình Ảnh */}
            <div className="mb-10">
              <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <UploadCloud size={20} className="text-[#F64B4B]" /> Hình ảnh sản phẩm
              </h2>
              <p className="text-sm text-gray-500 mb-4">Bạn có thể tải lên tối đa 5 ảnh. Ảnh đầu tiên sẽ làm ảnh bìa.</p>
              
              <div className="flex flex-wrap gap-4 mb-5">
                {imagePreviews.map((preview, index) => (
                  <div key={index} className="relative w-28 h-28 rounded-lg border border-gray-200 overflow-hidden">
                    <img src={preview} alt={`preview-${index}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 bg-white/80 hover:bg-red-500 text-gray-600 hover:text-white rounded-md p-1 backdrop-blur-sm transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}

                {images.length < 5 && (
                  <label className="w-28 h-28 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-[#F64B4B] hover:bg-red-50/50 transition-colors">
                    <Plus className="text-gray-400 mb-1" size={24} />
                    <span className="text-xs text-gray-500 font-medium">Thêm ảnh</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Nút gợi ý AI đơn giản */}
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-4 mt-2">
                <div className="flex gap-3 text-blue-800">
                  <Cpu size={24} className={images.length > 0 && !isAiLoading ? 'text-blue-500 animate-pulse' : 'text-blue-400'} />
                  <div>
                    <h3 className="font-semibold text-sm">Điền tự động bằng AI</h3>
                    <p className="text-xs text-blue-600/80 mt-0.5">Hệ thống sẽ phân tích ảnh và tự động viết tiêu đề, mô tả giúp bạn.</p>
                  </div>
                </div>
                
                <button
                  type="button"
                  onClick={handleAISuggest}
                  disabled={images.length === 0 || isAiLoading}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap
                    ${images.length === 0 
                      ? 'bg-white text-gray-400 border border-gray-200 cursor-not-allowed' 
                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-sm'
                    }
                  `}
                >
                  {isAiLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Đang xử lý...
                    </>
                  ) : (
                    'Sử dụng AI'
                  )}
                </button>
              </div>
            </div>

            <hr className="border-gray-100 my-8" />

            {/* 2. Thông tin cơ bản */}
            <div className="mb-10">
              <h2 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                <Tag size={20} className="text-[#F64B4B]" /> Thông tin chung
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tiêu đề sản phẩm <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="tieu_de"
                    value={formData.tieu_de}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#F64B4B] focus:border-[#F64B4B] outline-none transition-colors"
                    placeholder="Nhập tên sản phẩm rõ ràng, đầy đủ..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Danh mục <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="ma_danh_muc"
                    value={formData.ma_danh_muc}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#F64B4B] focus:border-[#F64B4B] outline-none transition-colors bg-white"
                  >
                    {categories.length > 0 ? (
                      categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.ten_danh_muc}
                        </option>
                      ))
                    ) : (
                      <option value="">Đang tải danh mục...</option>
                    )}
                  </select>
                </div>

                <div className="col-span-1 md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mô tả chi tiết
                  </label>
                  <textarea
                    name="mo_ta"
                    value={formData.mo_ta}
                    onChange={handleInputChange}
                    rows="5"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#F64B4B] focus:border-[#F64B4B] outline-none transition-colors resize-y"
                    placeholder="Tình trạng, cấu hình, thông số, phụ kiện đi kèm..."
                  ></textarea>
                </div>
              </div>
            </div>

            <hr className="border-gray-100 my-8" />

            {/* 3. Cấu hình giá và thời gian */}
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                <Clock size={20} className="text-[#F64B4B]" /> Cấu hình đấu giá
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Giá khởi điểm (Coin) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      name="gia_khoi_diem"
                      value={formData.gia_khoi_diem}
                      onChange={handleInputChange}
                      required
                      min="0"
                      className="w-full px-4 py-2.5 pl-10 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#F64B4B] focus:border-[#F64B4B] outline-none transition-colors font-medium"
                      placeholder="0"
                    />
                    <Coins size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bước giá (Coin) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      name="buoc_gia"
                      value={formData.buoc_gia}
                      onChange={handleInputChange}
                      required
                      min="0"
                      className="w-full px-4 py-2.5 pl-10 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#F64B4B] focus:border-[#F64B4B] outline-none transition-colors font-medium"
                      placeholder="0"
                    />
                    <Coins size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Thời gian bắt đầu <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="datetime-local"
                      name="thoi_gian_bat_dau"
                      value={formData.thoi_gian_bat_dau}
                      onChange={handleInputChange}
                      min={getMinStartTime()}
                      required
                      className={`w-full px-4 py-2.5 pl-10 border rounded-lg focus:ring-1 outline-none transition-colors ${
                        timeError && formData.thoi_gian_bat_dau 
                          ? 'border-red-500 focus:ring-red-500 focus:border-red-500' 
                          : 'border-gray-300 focus:ring-[#F64B4B] focus:border-[#F64B4B]'
                      }`}
                    />
                    <Clock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  </div>
                  {timeError && (
                    <p className="mt-1.5 text-sm text-red-500 flex items-start gap-1">
                      <Info size={14} className="mt-0.5 flex-shrink-0" />
                      {timeError}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Thời gian kết thúc <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="datetime-local"
                      name="thoi_gian_ket_thuc"
                      value={formData.thoi_gian_ket_thuc}
                      onChange={handleInputChange}
                      min={formData.thoi_gian_bat_dau || getMinStartTime()}
                      required
                      className="w-full px-4 py-2.5 pl-10 border border-gray-300 rounded-lg focus:ring-1 focus:ring-[#F64B4B] focus:border-[#F64B4B] outline-none transition-colors"
                    />
                    <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* Hành động */}
            <div className="mt-10 pt-6 border-t border-gray-100 flex flex-col-reverse sm:flex-row justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-6 py-2.5 rounded-lg border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors w-full sm:w-auto"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={!!timeError || images.length === 0 || isSubmitting}
                className={`px-6 py-2.5 rounded-lg font-medium text-white transition-colors w-full sm:w-auto flex items-center justify-center gap-2
                  ${!!timeError || images.length === 0 || isSubmitting
                    ? 'bg-gray-300 cursor-not-allowed'
                    : 'bg-[#F64B4B] hover:bg-red-600 shadow-sm'
                  }`}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Đang tải lên...
                  </>
                ) : (
                  'Gửi yêu cầu đăng'
                )}
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateAuction;
