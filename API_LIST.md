# Danh sách API Hệ thống TrustBid

Tài liệu này liệt kê tổng hợp toàn bộ 18 APIs hiện có trong Backend của dự án TrustBid, được chia thành các nhóm chức năng chính.

---

## 1. Nhóm Xác thực & Mật khẩu (`/api/auth`)
*Các API này là Public (Không yêu cầu đăng nhập).*

- **`POST /api/auth/register`**: Đăng ký tài khoản mới.
- **`POST /api/auth/login`**: Đăng nhập (trả về Token JWT và thông tin User).
- **`POST /api/auth/verify-otp`**: Nhập mã OTP (từ email) để xác thực tài khoản.
- **`POST /api/auth/resend-otp`**: Yêu cầu hệ thống gửi lại mã OTP mới vào email.
- **`POST /api/auth/forgot-password`**: Quên mật khẩu (Nhập email để nhận mã OTP khôi phục).
- **`POST /api/auth/reset-password`**: Đặt lại mật khẩu mới (Cần cung cấp mã OTP hợp lệ).
- **`POST /api/auth/change-password`**: Đổi mật khẩu (Yêu cầu phải đăng nhập / có Token).

---

## 2. Nhóm Hồ sơ người dùng (`/api/user`)
*Yêu cầu Header: `Authorization: Bearer <Token>`*

- **`GET /api/user/profile`**: Lấy toàn bộ thông tin cá nhân của người dùng hiện tại đang đăng nhập.
- **`PUT /api/user/profile`**: Chỉnh sửa/Cập nhật thông tin cá nhân.
- **`POST /api/user/avatar`**: Tải lên và thay đổi ảnh đại diện (avatar). Form-data chứa file ảnh.

---

## 3. Nhóm Xác minh danh tính KYC (`/api/kyc`)
*Yêu cầu Header: `Authorization: Bearer <Token>`*

- **`POST /api/kyc/submit`**: Tải lên ảnh CCCD mặt trước & mặt sau để chờ admin duyệt. (Form-data: `anh_cccd_truoc`, `anh_cccd_sau`).
- **`GET /api/kyc/status`**: Kiểm tra trạng thái hồ sơ KYC của tài khoản (Chưa nộp, Đang chờ duyệt, Đã duyệt, Từ chối).

---

## 4. Nhóm Quản lý Đấu giá (`/api/user/auction`)
*Yêu cầu Header: `Authorization: Bearer <Token>`*

- **`POST /api/user/auction/create`**: Người dùng tạo một phiên đấu giá mới. Hỗ trợ upload tối đa 5 hình ảnh sản phẩm cùng lúc.

---

## 5. Nhóm Tính năng Trí tuệ Nhân tạo (`/api/user/ai`)
*Yêu cầu Header: `Authorization: Bearer <Token>`*

- **`POST /api/user/ai/suggest`**: Tải một bức ảnh sản phẩm lên. AI sẽ tự động phân tích ảnh và trả về các gợi ý (Tên sản phẩm, mô tả chi tiết, giá khởi điểm dự kiến).

---

## 6. Nhóm Danh mục sản phẩm (`/api/categories`)
*Public API*

- **`GET /api/categories`**: Lấy danh sách các phân loại danh mục sản phẩm (ví dụ: Đồng hồ, Xe, Tranh ảnh, Đồ cổ...) để hiển thị ra màn hình chính.

---

## 7. Nhóm Quản trị viên Admin (`/api/admin/users`)
*Yêu cầu Header: `Authorization: Bearer <Token>`*
*Yêu cầu bổ sung: Tài khoản phải có `vai_tro` là `ADMIN`.*

- **`GET /api/admin/users`**: Lấy danh sách tất cả người dùng (Member). Hỗ trợ truyền Query Params để:
  - Tìm kiếm (`?search=...`)
  - Lọc xác thực (`?verification=verified/unverified`)
  - Lọc trạng thái (`?status=active/locked`)
- **`PATCH /api/admin/users/:id/toggle-lock`**: Thực hiện khóa (hoặc mở khóa) tài khoản của một người dùng theo `id`.

---

## 8. Khác
- **`GET /api/health`**: API kiểm tra "sức khỏe" hệ thống. Trả về status 200 nếu Server hoạt động bình thường.

## 9. API cho model AI
gemini-2.5-flash: AIzaSyB87_a68fvBAt8Y44L1aKn2JeMa9KKJZ6A
gemini-flash-latest: AIzaSyBegqpoASwoz_lCboHfAcnnig_cJpzOn3s