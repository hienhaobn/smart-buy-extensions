# HƯỚNG DẪN SỬ DỤNG HỆ THỐNG "RẺCHƯA?" (CẬP NHẬT PHIÊN BẢN BACKEND NESTJS)
> **Công cụ theo dõi lịch sử giá thực, so sánh giá liên sàn & chuyển đổi link Affiliate**

---

## 🌟 GIỚI THIỆU CHUNG
**"RẻChưa?"** đã được nâng cấp lên kiến trúc mô-đun 3 lớp chuyên nghiệp:
1. **Ứng dụng Web PWA (Next.js 14)**: Giao diện người dùng hiện đại, PWA di động và proxy API.
2. **Backend API (NestJS)**: Cào dữ liệu thời gian thực từ sàn TMĐT lớn (Ví dụ: **Live Tiki API**) và xử lý chuyển đổi link tiếp thị liên kết **AccessTrade**.
3. **Chrome Extension (V3)**: Tiện ích bôi đen bóc tách giá tiền trực tiếp trên trang mua sắm.

Đồng thời, dự án đã bổ sung **Bộ khung quy chuẩn triển khai sản phẩm phần mềm (SOPs)** nằm tại thư mục [docs/rules-and-skills/](file:///c:/Code/Project/price-compare/docs/rules-and-skills/) nhằm hướng dẫn chi tiết quy trình cho các vai trò: **BA, PM, PO, Frontend, Backend và QA**.

---

## 1. KHỞI CHẠY BACKEND NESTJS (DỮ LIỆU THẬT & AFFILIATE)

### Bước 1: Cấu hình mã đối tiếp thị liên kết (Affiliate)
* Trong thư mục `/backend`, bạn có thể tạo một tệp tin `.env` (hoặc cấu hình biến môi trường hệ thống) với nội dung:
  ```env
  ACCESSTRADE_PUB_ID=MÃ_ĐỐI_TÁC_CỦA_BẠN
  ```
  *Nếu không cấu hình, hệ thống sẽ tự động sử dụng một ID chạy thử nghiệm mặc định để đảm bảo việc cào dữ liệu và so sánh không bị gián đoạn.*

### Bước 2: Khởi chạy Backend NestJS
1. Mở một cửa sổ Terminal mới.
2. Di chuyển vào thư mục `/backend`:
   ```bash
   cd backend
   ```
3. Cài đặt các gói thư viện phụ thuộc:
   ```bash
   npm install
   ```
4. Khởi chạy dự án ở chế độ phát triển:
   ```bash
   npm run start:dev
   ```
5. NestJS API sẽ lắng nghe tại cổng **3001** (`http://localhost:3001`).

---

## 2. KHỞI CHẠY FRONTEND NEXT.JS (PWA WEB APP)

1. Mở một cửa sổ Terminal khác.
2. Di chuyển vào thư mục `/web`:
   ```bash
   cd web
   ```
3. Cài đặt thư viện:
   ```bash
   npm install
   ```
4. Khởi chạy máy chủ Frontend:
   ```bash
   npm run dev
   ```
5. Truy cập địa chỉ [http://localhost:3000](http://localhost:3000).

### 🛡️ Tính năng kiên cố (Resilient Proxy Mode):
* Nếu bạn khởi chạy cả **Next.js** và **NestJS**, trang tìm kiếm sẽ lấy **dữ liệu thật 100% từ Tiki API** (ví dụ bạn tìm `"sách"` sẽ ra danh sách sách thật đang được bán hiện tại với giá thật trên Tiki). Các liên kết mua hàng cũng được tự động bọc mã chuyển hướng AccessTrade.
* Nếu bạn **tắt hoặc chưa khởi chạy NestJS**, máy chủ Next.js sẽ tự động phát hiện và kích hoạt **Cơ chế dự phòng an toàn (Local Fallback)**. Người dùng vẫn xem được biểu đồ, so sánh giá bình thường bằng dữ liệu ước lượng mà không gặp bất kỳ lỗi trắng trang nào!

---

## 3. CÀI ĐẶT TIỆN ÍCH CHROME EXTENSION

1. Truy cập `chrome://extensions/` trên Chrome hoặc Edge.
2. Bật công tắc **"Developer mode"** ở góc trên bên phải.
3. Nhấp vào nút **"Load unpacked"** và chọn thư mục [extension/](file:///c:/Code/Project/price-compare/extension) của dự án.
4. Giờ đây, khi bôi đen bất kỳ giá tiền hoặc tên sản phẩm nào trên web, nút **🏷️ RẻChưa?** sẽ xuất hiện để trượt ra Side Panel so sánh nhanh.

---

## 📚 ĐỌC BỘ TIÊU CHUẨN QUY TRÌNH PHẦN MỀM (docs/rules-and-skills/)

Chúng tôi đã thiết kế chi tiết 4 bộ tài liệu chuẩn hóa quy trình, đại diện cho tinh hoa quản trị phần mềm:
* **[BA - PM - PO Quy trình](file:///c:/Code/Project/price-compare/docs/rules-and-skills/BA_PM_PO_PROCESS.md)**: Cách PO quản lý backlog, BA đặc tả luồng Affiliate và PM kiểm soát Sprint theo Agile.
* **[Frontend Quy chuẩn](file:///c:/Code/Project/price-compare/docs/rules-and-skills/FRONTEND_ARCHITECTURE.md)**: Các quy tắc phối màu Slate-Tím, thiết kế Glassmorphism, xử lý lỗi chớp nháy (Hydration) và kích thước điểm chạm di động (PWA).
* **[Backend Quy chuẩn](file:///c:/Code/Project/price-compare/docs/rules-and-skills/BACKEND_NESTJS_ARCHITECTURE.md)**: Cách mô-đun hóa NestJS, cấu trúc API cào dữ liệu sống và các biện pháp bảo mật CORS.
* **[QA/QC Quy chuẩn](file:///c:/Code/Project/price-compare/docs/rules-and-skills/QA_TESTING_GUIDELINE.md)**: Quy trình kiểm thử trường hợp cực đoan (Edge-case), kiểm thử bảo mật (SQLi/XSS) và các phép đo thời gian trễ API (<250ms).
