# CẨM NANG KIỂM THỬ PHẦN MỀM (QA/QC VETERAN PROTOCOLS)
> **Quy trình kiểm thử 10 năm kinh nghiệm dành cho dự án RẻChưa?**

---

## 1. KHUNG KIỂM THỬ TOÀN DIỆN (QA CHECKLIST)

Là một Tester kỳ cựu với 10 năm kinh nghiệm thực chiến trong các tập đoàn công nghệ lớn, mục tiêu của tôi là đảm bảo sản phẩm **không có lỗi nghiêm trọng (Blocker/Critical)** khi đến tay người tiêu dùng, đồng thời mang lại trải nghiệm tương tác liền mạch tuyệt đối.

### Bảng phân bổ kịch bản kiểm thử:

| Nhóm Kiểm Thử | Tên Kịch Bản | Mục Tiêu | Trạng Thái Kỳ Vọng |
| :--- | :--- | :--- | :--- |
| **Giao Diện (UI)** | Hydration Check | Kiểm tra tải lại trang Web trên Chrome di động | Không chớp nháy màn hình, biểu đồ dựng mượt |
| **Giao Diện (UI)** | Touch Target Size | Đo kích thước các nút bấm trên iPhone | Đạt chuẩn tối thiểu 44px x 44px |
| **Nghiệp Vụ (Function)** | URL Scraper Regex | Dán link Shopee có chứa mã theo dõi | Lọc sạch mã theo dõi, trích xuất chính xác tên sản phẩm |
| **Nghiệp Vụ (Function)** | Affiliate Deep Link | Nhấn nút "Đến nơi bán" | Chuyển hướng thành công sang link AccessTrade |
| **Nghiệp Vụ (Function)** | Local Storage Alarm | Cài đặt báo động giảm giá | Dữ liệu lưu trữ đúng định dạng trên thiết bị của khách |
| **Bảo Mật (Security)** | SQLi / XSS Input | Gõ chuỗi `<script>alert('hack')</script>` vào ô tìm kiếm | Lọc sạch thẻ HTML độc hại, chuyển thành chuỗi tìm kiếm text an toàn |
| **Hiệu Năng (Perf)** | API Response Time | Kiểm tra phản hồi cào dữ liệu | Dưới 250ms cho các truy vấn trực tiếp |

---

## 2. KIỂM THỬ TRƯỜNG HỢP CỰC ĐOAN (EDGE-CASE TESTING)

Để bảo đảm hệ thống vận hành bền bỉ dưới mọi tác động bất thường từ phía người dùng:

### A. Kiểm thử liên kết không hợp lệ (Broken & Malicious Links):
* **Kịch bản**: Người dùng nhập link Facebook hoặc link báo dantri.com.vn vào thanh phân tích của RẻChưa.
* **Hành vi kiểm soát**: Hệ thống không được phép crash hoặc báo lỗi lập trình. NestJS bắt buộc phải phân tích ra là link không thuộc danh sách TMĐT hỗ trợ, trả về thông báo lỗi thân thiện: *“Liên kết này hiện chưa được hỗ trợ. Vui lòng dán link Shopee, Lazada hoặc Tiki.”*

### B. Kiểm thử đầu vào giá trị âm hoặc cực đại (Extreme Inputs):
* **Kịch bản**: Nhập mức giá báo động là số âm (`-50.000đ`) hoặc số cực đại vượt quá giới hạn hiển thị của VND (`999.999.999.999đ`).
* **Hành vi kiểm soát**: Form đăng ký phải chặn số âm ở tầng Frontend (sử dụng thuộc tính `min="0"` hoặc validate bằng Javascript), và giới hạn giá trị tối đa để bảo vệ cơ sở dữ liệu.

### C. Kiểm thử mất mạng đột ngột (Offline Mode Validation):
* **Kịch bản**: Đang xem biểu đồ lịch sử giá mà điện thoại mất kết nối mạng (Đi vào tầng hầm, mất sóng).
* **Hành vi kiểm soát**: Nhờ có Service Worker của PWA, trang web sẽ chuyển hướng mượt mà sang trang Offline chứa logo thương hiệu và thông báo lịch sự, thay vì hiện màn hình trắng xóa gây hoang mang cho người dùng.

---

## 3. CHỈ SỐ HIỆU NĂNG THEN CHỐT (PERFORMANCE MEASUREMENTS)

Hệ thống được coi là đạt chuẩn chất lượng khi vượt qua các bài đo hiệu năng sau:

1. **Thời gian nạp đầu tiên (FCP - First Contentful Paint)**: Dưới **1.2 giây** trên đường truyền di động 4G tiêu chuẩn.
2. **Thời gian trễ phản hồi chuyển tiếp link Affiliate**: Dưới **100ms** để đảm bảo quá trình chuyển đổi link không làm suy giảm tỷ lệ mua hàng của khách.
3. **Mức tiêu hao tài nguyên**: Tiện ích mở rộng Chrome Extension hoạt động dưới nền không được chiếm dụng quá **20MB bộ nhớ RAM** và không làm chậm tốc độ tải trang gốc.
