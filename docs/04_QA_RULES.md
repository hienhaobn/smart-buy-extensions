# Quy Tắc Đảm Bảo Chất Lượng (QA / Testing)

## 1. Tiêu Chuẩn Test Đầu Vào
- **Edge cases input (URL bẩn):** Test các URL chứa các query params dư thừa, UTM trackers, ID sai định dạng.
- **Tên sản phẩm SEO bẩn:** Test cơ chế lọc từ khóa, đảm bảo 1 tên sản phẩm dài 30 chữ từ URL Shopee phải được làm gọn thành 4-6 từ khóa lõi khi query API khác.
- **Số liệu biên:** Giá sản phẩm có thể lên đến vài trăm triệu VNĐ (vd: Xe máy, iPhone) - UI không được vỡ.

## 2. Tiêu Chuẩn Hiển Thị UI/UX
- **Overflow & Wrap:** Tên sản phẩm quá dài (nhất là trên điện thoại) phải được thiết lập `break-words` hoặc `truncate`.
- **Hydration Errors:** Charts (như Recharts) luôn luôn phải được load ở phía Client (mount). Nếu QA thấy lỗi hydration trên console Next.js, DEV phải fix lập tức.

## 3. Quy Trình Test Fallback
- **Giả lập Down-time:** QA phải chủ động chặn (block) request của Shopee API hoặc tắt Backend NestJS để kiểm tra xem Frontend Next.js API có thực thi tốt nhiệm vụ fallback (chuyển sang tự crawl) hay không.
- Nếu trắng trang, hoặc quay đều (infinite spin) -> FAIL.

## 4. Automation & Build Checks
- Trước khi push code, bắt buộc phải vượt qua bước Type Checking: `npx tsc --noEmit`. Không chấp nhận lỗi TypeScript kiểu dư thừa (TS2367, TS4053...).
