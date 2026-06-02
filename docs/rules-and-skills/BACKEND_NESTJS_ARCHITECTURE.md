# HƯỚNG DẪN KIẾN TRÚC BACKEND NESTJS & DỮ LIỆU THẬT
> **Kiến trúc mô-đun NestJS, cấu trúc API cào dữ liệu trực tiếp và bảo mật**

---

## 1. THIẾT KẾ MÔ-ĐUN HỆ THỐNG NESTJS (MODULAR NEXT-GEN ARCHITECTURE)

NestJS là sự lựa chọn số một cho dự án Backend nhờ cấu trúc mô-đun hóa chặt chẽ và khả năng mở rộng tuyệt vời. Cấu trúc thư mục của chúng tôi tuân thủ triết lý Single Responsibility (Đơn nhiệm):

```
backend/
├── src/
│   ├── main.ts                 # Bootstrap ứng dụng, cài đặt CORS và Global Pipes
│   ├── app.module.ts           # Root Module liên kết các mô-đun con
│   ├── scraper/                # Mô-đun cào và xử lý dữ liệu từ sàn TMĐT
│   │   ├── scraper.module.ts
│   │   ├── scraper.controller.ts
│   │   └── scraper.service.ts
│   └── affiliate/              # Mô-đun chuyển đổi link đối tác AccessTrade
│       ├── affiliate.module.ts
│       └── affiliate.service.ts
```

---

## 2. QUY TRÌNH KẾT NỐI API THỰC & CÀO DỮ LIỆU (REAL DATA INGESTION)

Để lấy được dữ liệu thời gian thực cho người dùng, dịch vụ `ScraperService` phải áp dụng cơ chế đa tầng (multi-tier ingestion):

### A. Tầng Kết Nối API Trực Tiếp (Tiki & Shopee Public APIs):
* **Tiki API Integration**: 
  - Tiki cung cấp các API công khai cho tìm kiếm. NestJS sẽ gọi trực tiếp đến `https://tiki.vn/api/v2/products?q=[tên_sản_phẩm]&limit=5` bằng thư viện `@nestjs/axios`.
  - Dữ liệu trả về chứa đầy đủ thông tin: tiêu đề, giá bán, phần trăm giảm giá, đánh giá sao, số lượng đánh giá và hình ảnh sản phẩm thực.
* **Shopee Search API Structure**:
  - Gọi đến API tìm kiếm công khai: `https://shopee.vn/api/v4/search/search_items?by=relevancy&keyword=[tên]&limit=5&newest=0&order=desc`.
  - Thiết lập các tiêu đề HTTP (Headers) giả lập trình duyệt chính xác (User-Agent, Accept-Language) để tránh bị cơ chế an ninh Cloudflare của Shopee chặn yêu cầu.

### B. Tầng Trích Xuất HTML (Lazada Parsing):
* Do Lazada tích hợp các hệ thống anti-bot rất mạnh (Akamai), dịch vụ sẽ áp dụng cơ chế phân tích HTML bằng thư viện `cheerio` khi nhận được link trực tiếp từ người dùng.
* Nếu yêu cầu cào dữ liệu HTML trực tiếp thất bại do tường lửa chặn, hệ thống phải tự động chuyển sang cơ chế **Fallback dữ liệu tương đương** bằng thuật toán ước lượng chéo từ các sàn đối thủ để không làm hỏng trải nghiệm của người dùng.

---

## 3. TIÊU CHUẨN BẢO MẬT & ĐỘ TIN CẬY (SECURITY & STABILITY)

* **Kiểm soát nguồn gốc (CORS Whitelisting)**:
  - Cho phép các yêu cầu truy vấn đến từ localhost:3000 (Frontend Web) và các ID ứng dụng của Chrome Extension.
  - Cài đặt trong `main.ts`:
  ```typescript
  app.enableCors({
    origin: "*", // Mở rộng trong quá trình phát triển để Chrome Extension gọi trực tiếp được
    methods: "GET,POST,PUT,DELETE",
  });
  ```
* **Bảo vệ mã tiếp thị (Affiliate Security)**:
  - Biến môi trường `.env` kiểm soát mã tiếp thị liên kết: `ACCESSTRADE_PUB_ID`.
  - Luôn kiểm tra tính hợp lệ của mã trước khi chuyển tiếp. Nếu biến này trống, trả về link gốc thay vì link lỗi.
* **Cơ chế chịu lỗi (Fault Tolerance)**:
  - Sử dụng block `try-catch` bọc ngoài toàn bộ các yêu cầu HTTP gọi đến sàn.
  - Nếu API Shopee gặp sự cố, hệ thống vẫn phải xử lý và trả về kết quả tìm kiếm của Tiki một cách bình thường thay vì trả về lỗi hệ thống 500.
