# Quy Trình Triển Khai Sản Phẩm - Vai Trò PO / PM / BA

## 1. Product Owner (PO)
- **Tầm Nhìn & Chiến Lược:** Định hướng sản phẩm "RẻChưa" là công cụ so sánh giá minh bạch nhất Việt Nam.
- **KPI cốt lõi:** Số lượng user cài đặt extension, tỷ lệ click qua link Affiliate (Conversion Rate), DAU/MAU của Web/App.
- **Quyết Định Tính Năng:** Ưu tiên cao nhất cho tính năng Báo động giảm giá & Mở panel so sánh nhanh (Quick Compare) vì đây là "Aha moment" của user.

## 2. Project Manager (PM)
- **Mô Hình Quản Lý:** Scrum/Agile (Sprint 2 tuần).
- **Quy Trình Release:**
  - `Code Freeze`: Thứ 4 hàng tuần.
  - `Staging Testing`: Thứ 5 hàng tuần.
  - `Production Release`: Thứ 6 hàng tuần (Sáng). Tránh release chiều Thứ 6.
- **Kiểm Soát Rủi Ro:** Luôn phải có Fallback API. Nếu Shopee sập/chặn, hệ thống phải tự rẽ nhánh sang Tiki (như thiết kế v2 hiện tại).

## 3. Business Analyst (BA)
- **Luồng Dữ Liệu:** 
  - Phân tích và mapping các trường dữ liệu từ các sàn khác nhau (Shopee, Tiki, Lazada) về một chuẩn chung của `RẻChưa`.
  - Nghiên cứu cơ chế "Affiliate Deep Linking" của AccessTrade để đảm bảo 100% link out đều có tracking cookie.
- **Tối Ưu Trải Nghiệm:**
  - Viết tài liệu "Mẹo mua sắm thông thái" cho user.
  - Định nghĩa rõ logic của `dealRating`: `best_deal` (rẻ hơn 15% trung bình), `good_deal` (rẻ hơn 5-15%), `normal` (cùng mức), `overpriced` (cao hơn).
