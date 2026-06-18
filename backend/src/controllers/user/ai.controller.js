const { GoogleGenerativeAI } = require('@google/generative-ai');
const pool = require('../../config/db');

// Khởi tạo Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

exports.suggestAuctionInfo = async (req, res) => {
  let connection;
  try {
    const userId = req.user.id;

    // 1. KIỂM TRA GIỚI HẠN (RATE LIMITING) BẰNG DATABASE
    connection = await pool.getConnection();
    
    const [userRows] = await connection.execute(
      'SELECT so_lan_dung_ai, ngay_dung_ai_cuoi FROM nguoi_dung WHERE id = ?',
      [userId]
    );

    if (userRows.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Người dùng không tồn tại' });
    }

    const user = userRows[0];
    const today = new Date().toISOString().split('T')[0]; // Lấy ngày hiện tại YYYY-MM-DD
    
    let currentUsageCount = user.so_lan_dung_ai || 0;
    let lastUsageDate = user.ngay_dung_ai_cuoi ? new Date(user.ngay_dung_ai_cuoi).toISOString().split('T')[0] : null;

    // Nếu là ngày mới, reset số lần dùng về 0
    if (lastUsageDate !== today) {
      currentUsageCount = 0;
    }

    // Nếu đã dùng đủ 3 lần trong ngày hôm nay -> Chặn
    if (currentUsageCount >= 3) {
      return res.status(403).json({
        status: 'error',
        message: 'Bạn đã hết 3 lượt sử dụng AI miễn phí trong ngày hôm nay. Vui lòng quay lại vào ngày mai!'
      });
    }

    // 2. KIỂM TRA ẢNH UPLOAD LÊN
    if (!req.file) {
      return res.status(400).json({ status: 'error', message: 'Vui lòng cung cấp 1 hình ảnh để AI phân tích.' });
    }

    // 3. LẤY DANH SÁCH DANH MỤC TỪ DATABASE ĐỂ HƯỚNG DẪN AI
    const [danhMucs] = await connection.execute('SELECT id, ten_danh_muc FROM danh_muc WHERE trang_thai_hoat_dong = 1');
    const chuoiHuongDanDanhMuc = danhMucs.map(dm => `${dm.id} nếu là "${dm.ten_danh_muc}"`).join(', ');

    // 4. GỌI GOOGLE GEMINI API ĐỂ PHÂN TÍCH
    // Khôi phục lại gemini-flash-latest vì đây là model duy nhất tương thích với phiên bản SDK hiện tại
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Chuyển ảnh từ RAM (buffer) sang định dạng mà Gemini hiểu (base64 inline)
    const imagePart = {
      inlineData: {
        data: req.file.buffer.toString("base64"),
        mimeType: req.file.mimetype
      },
    };

    const prompt = `
    Bạn là một chuyên gia định giá và mô tả sản phẩm trên sàn đấu giá đồ điện tử/sưu tầm/vật phẩm giá trị.
    Hãy phân tích bức ảnh này và đưa ra gợi ý điền form tạo phiên đấu giá. 
    YÊU CẦU BẮT BUỘC: Bạn PHẢI trả về ĐÚNG DUY NHẤT một chuỗi JSON hợp lệ, không chứa mã markdown (như \`\`\`json), không giải thích thêm.
    
    Cấu trúc JSON cần trả về chính xác như sau:
    {
      "tieu_de": "(Tên sản phẩm ngắn gọn, thu hút, rõ ràng, ví dụ: iPhone 15 Pro Max 256GB - VN/A)",
      "mo_ta": "(Viết 3-4 dòng gạch đầu dòng mô tả chi tiết: Tình trạng ngoại hình, Phân tích những gì bạn thấy trong ảnh, Tính năng nổi bật)",
      "ma_danh_muc": "(Trả về CHỈ 1 con số ID phù hợp nhất trong danh sách sau: ${chuoiHuongDanDanhMuc}. Nếu không có cái nào khớp hoàn toàn, hãy chọn cái gần giống nhất)",
      "gia_khoi_diem": "(Đoán giá trị khởi điểm hợp lý cho sản phẩm này bằng VNĐ, CHỈ trả về số, không có dấu phẩy hay chữ VNĐ, ví dụ: 15000000)",
      "buoc_gia": "(Đoán bước giá hợp lý, ví dụ: 500000)"
    }
    `;

    const result = await model.generateContent([prompt, imagePart]);
    const responseText = result.response.text();
    console.log("Raw AI Response:", responseText); // In ra log để kiểm tra
    
    // Dùng regex để tìm khối JSON bên trong câu trả lời của AI (đề phòng AI nói lảm nhảm trước/sau JSON)
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      throw new Error("AI không trả về định dạng JSON hợp lệ.");
    }
    
    const cleanJsonString = jsonMatch[0];
    const aiData = JSON.parse(cleanJsonString);

    // Quy đổi từ VNĐ sang Coin (1.000 VNĐ = 1 Coin)
    if (aiData.gia_khoi_diem) {
      aiData.gia_khoi_diem = Math.round(Number(aiData.gia_khoi_diem) / 1000).toString();
    }
    if (aiData.buoc_gia) {
      aiData.buoc_gia = Math.round(Number(aiData.buoc_gia) / 1000).toString();
    }

    // 4. CẬP NHẬT LƯỢT DÙNG VÀO DATABASE
    await connection.execute(
      'UPDATE nguoi_dung SET so_lan_dung_ai = ?, ngay_dung_ai_cuoi = ? WHERE id = ?',
      [currentUsageCount + 1, today, userId]
    );

    // 5. TRẢ KẾT QUẢ CHO FRONTEND
    return res.status(200).json({
      status: 'success',
      data: aiData,
      usageLeft: 3 - (currentUsageCount + 1)
    });

  } catch (error) {
    console.error('Lỗi khi gọi AI Suggestion:', error);
    return res.status(500).json({
      status: 'error',
      message: 'Có lỗi xảy ra trong quá trình AI phân tích: ' + (error.message || 'Lỗi không xác định')
    });
  } finally {
    if (connection) connection.release();
  }
};
