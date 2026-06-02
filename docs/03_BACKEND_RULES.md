# Quy Tắc Kiến Trúc Backend (NestJS)

## 1. Thiết Kế Module
- **Kiến trúc:** Dựa trên các modules (AffiliateModule, ScraperModule, v.v.). Mỗi domain logic phải có module, controller, và service riêng.
- **Dependency Injection (DI):** Không khởi tạo bằng `new`. Luôn sử dụng `@Injectable()` và constructor injection.

## 2. Scraping & Resilience (Kháng Lỗi)
- **Rate Limiting:** Các API cào dữ liệu phải có Timeout (ví dụ 5000ms) để tránh treo server.
- **Fallback Logic:** BẮT BUỘC. Nếu API một nền tảng chết (như Shopee HTTP 403), code phải rẽ nhánh tự động sang chiến lược dự phòng (ví dụ: bóc tách từ khóa từ URL slug và gọi API khác như Tiki).
- **SEO Keyword Sanitization:** Trước khi gọi API tìm kiếm, phải lọc bỏ các từ khóa SEO tiếng Việt vô nghĩa (như "siêu rẻ", "thoáng khí", "cao cấp") để kết quả chéo chính xác nhất.

## 3. Định Tuyến & Bảo Mật
- Route API phải có prefix `/api`.
- CORS (Cross-Origin Resource Sharing) phải được bật tại file `main.ts` để Extension và Web App có thể fetch data dễ dàng.
- Tuyệt đối không hardcode API Keys trong source code (sử dụng `.env`).

## 4. Affiliate Data
- Moị kết quả trả về `Client` ở list `comparisons` phải được lồng (wrap) qua hàm `convertToAffiliate` của hệ thống để đảm bảo thu nhập Affiliate Marketing.
