# HƯỚNG DẪN QUY TRÌNH BA - PM - PO (AGILE & MONETIZATION)
> **Quy trình quản lý sản phẩm, đặc tả yêu cầu và chiến lược kiếm tiền từ Affiliate**

---

## 1. PHÂN ĐỊNH VAI TRÒ TRONG DỰ ÁN (BA - PM - PO)

Mặc dù vận hành theo mô hình Solo Developer (một lập trình viên kiêm nhiệm tất cả), dự án vẫn tuân thủ nghiêm ngặt ranh giới tư duy giữa các vai trò để bảo đảm sản phẩm hoàn thành có chất lượng cao nhất:

* **Product Owner (PO - Chủ sở hữu sản phẩm)**:
  - Định hình tầm nhìn sản phẩm: Tập trung tối đa vào trải nghiệm người dùng cuối (tuổi từ 20-35).
  - Quản lý Product Backlog: Sắp xếp thứ tự ưu tiên các tính năng dựa trên giá trị kinh doanh (Affiliate Revenue) và tính cấp thiết (tra cứu lịch sử giá).
  - Phê duyệt chất lượng đầu ra (Definition of Done).
* **Business Analyst (BA - Nhà phân tích nghiệp vụ)**:
  - Khai thác nghiệp vụ: Mẫu hóa cấu trúc dữ liệu sản phẩm, phân tích hành vi mua sắm của giới trẻ Việt Nam.
  - Viết tài liệu đặc tả (SRS - Software Requirement Specifications): Thiết kế luồng chuyển đổi đường link liên kết (Deep Link) sang mã tiếp thị liên kết.
  - Phân tích tích hợp bên thứ ba: Đánh giá khả năng kết nối API của Shopee, Lazada, Tiki và mạng lưới tiếp thị đối tác (AccessTrade).
* **Project Manager (PM - Quản trị dự án)**:
  - Hoạch định tiến độ (Sprint Planning) và kiểm soát rủi ro kỹ thuật (ví dụ: Lazada chặn scraping).
  - Đảm bảo tính liên kết giữa Frontend, Backend và Chrome Extension.
  - Tổ chức báo cáo chất lượng và triển khai hạ tầng.

---

## 2. CHU KỲ PHÁT TRIỂN PHẦN MỀM AGILE (AGILE SPRINT LIFECYCLE)

Dự án áp dụng quy trình **Scrum/Agile** tinh gọn với chu kỳ Sprint 1 tuần:

1. **Sprint Planning (Hoạch định Sprint)**: Đầu mỗi tuần, chọn ra các thẻ tính năng quan trọng nhất từ Backlog để cam kết hoàn thành.
2. **Daily Standup (Họp hằng ngày)**: Solo dev tự đánh giá 3 câu hỏi: Hôm qua làm gì? Hôm nay làm gì? Có gặp khó khăn gì không? (Giúp phát hiện sớm các vấn đề chặn đứng tiến độ như bất đối xứng dữ liệu API).
3. **Sprint Review (Đánh giá Sprint)**: Chạy thử nghiệm sản phẩm thực tế, nghiệm thu giao diện hiển thị và độ chuẩn xác của dữ liệu API.
4. **Sprint Retrospective (Cải tiến quy trình)**: Phân tích các lỗi phát sinh (ví dụ: thiếu hình ảnh khi bôi đen giá tiền) để tối ưu hóa code ở Sprint tiếp theo.

---

## 3. CHIẾN LƯỢC KIẾM TIỀN TIẾP THỊ LIÊN KẾT (AFFILIATE MONETIZATION)

Đây là giá trị cốt lõi giúp hệ thống sinh lời thụ động mà không gây khó chịu cho người mua sắm.

### Sơ đồ luồng chuyển đổi liên kết (AccessTrade Deep Link Workflow):

```
[Người dùng Click "Đến nơi bán"] 
         │
         ▼
[Gửi link gốc đến NestJS Backend: /api/affiliate/convert]
         │
         ▼
[Backend xác định sàn: Shopee, Lazada, Tiki, hay Amazon]
         │
         ▼
[Backend kiểm tra .env lấy mã đối tác ACCESSTRADE_PUB_ID]
         │
         ▼
[Backend tạo link chuyển hướng Deep Link chuẩn AccessTrade]
Ví dụ: https://fast.accesstrade.com.vn/deep_link/XXXXXXXXXXXX?url=[ENCODED_ORIGINAL_URL]
         │
         ▼
[Trả về Link Affiliate cho Client] ───► [Mở tab mới dẫn đến sàn mua sắm]
                                                   │
                                                   ▼
                                      [Phát sinh giao dịch mua hàng]
                                                   │
                                                   ▼
                                 [Nhận hoa hồng chuyển đổi 2% - 10%]
```

### Tiêu chuẩn kỹ thuật cho Affiliate Links:
* **Tính bảo mật**: Tuyệt đối không hardcode Publisher ID ở Client (tránh bị kẻ xấu đánh cắp hoặc thay thế mã). Toàn bộ quá trình chuyển đổi bắt buộc phải xử lý dưới Backend (NestJS).
* **Độ trễ**: Thời gian phản hồi xử lý chuyển đổi link phải dưới **100ms** để không gây gián đoạn trải nghiệm click của người dùng.
* **Fallback an toàn**: Nếu dịch vụ chuyển đổi link lỗi hoặc mã Publisher ID chưa được cài đặt, hệ thống sẽ trả về đường link gốc ngay lập tức để người dùng vẫn mua được hàng bình thường.

---

## 4. DANH SÁCH USER STORIES ƯU TIÊN CAO (PRODUCT BACKLOG)

1. **US-01: Tra cứu lịch sử giá thực**
   - *Là một* người mua hàng thông thái,
   - *Tôi muốn* xem biểu đồ biến động giá của sản phẩm trong 90 ngày,
   - *Để tôi* biết giá hiện tại là thật hay ảo trước khi rút ví.
2. **US-02: So sánh liên sàn chéo**
   - *Là một* người thích săn deal rẻ nhất,
   - *Tôi muốn* biết cùng một món đồ thì Shopee, Lazada hay Tiki đang rẻ hơn,
   - *Để tôi* chọn đúng sàn có lợi nhất để mua.
3. **US-03: Nhận thông báo sập giá**
   - *Là một* người bận rộn,
   - *Tôi muốn* đăng ký mức giá mong muốn mua và nhận thông báo đẩy khi giá sập xuống mức đó,
   - *Để tôi* không bỏ lỡ deal hời mà không cần tốn thời gian kiểm tra thủ công hàng ngày.
