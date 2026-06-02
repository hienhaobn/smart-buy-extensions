# HƯỚNG DẪN KIẾN TRÚC FRONTEND & GIAO DIỆN
> **Tiêu chuẩn thiết kế giao diện Next.js, TailwindCSS, TypeScript và ứng dụng PWA di động**

---

## 1. THIẾT KẾ HỆ THỐNG GIAO DIỆN (DESIGN SYSTEM TOKENS)

Để cuốn hút khách hàng trẻ (20-35 tuổi), giao diện của "RẻChưa?" bắt buộc phải tuân thủ các quy tắc thẩm mỹ hiện đại:

* **Bảng màu (Harmony Palette)**:
  - **Màu nền tối (Darkbg)**: Sử dụng Slate đậm `#0b0c14` kết hợp card nền `#131524` để tạo cảm giác vũ trụ, cao cấp và dịu mắt khi mua sắm ban đêm.
  - **Màu thương hiệu (Brand Color)**: Tím neon `#7c3aed` biểu thị cho công nghệ, trí tuệ nhân tạo (AI).
  - **Màu chỉ số tốt (Positive Green)**: Xanh ngọc `#10b981` biểu thị cho mức giá sập sàn, deal hời cực tốt.
  - **Màu chỉ số xấu (Warning Amber)**: Vàng hổ phách `#f59e0b` dùng cho cảnh báo giá đang bị đắt.
* **Giao diện Glassmorphism (Kính mờ)**:
  - Áp dụng hiệu ứng mờ hậu cảnh: `backdrop-filter: blur(12px)`.
  - Viền mỏng bán trong suốt để phân biệt các lớp thẻ: `border: 1px solid rgba(255, 255, 255, 0.08)`.
  - Đổ bóng nhẹ phản xạ ánh sáng tím: `box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37)`.
* **Hoạt ảnh vi mô (Micro-animations)**:
  - Các nút tương tác quan trọng phải có hiệu ứng nhấc lên khi hover (`hover:-translate-y-0.5 transition-all`) và lõm xuống khi click (`active:scale-95`).

---

## 2. QUY CHUẨN PHÁT TRIỂN NEXT.JS (APP ROUTER BEST PRACTICES)

* **Phân định Server vs Client Components**:
  - Mặc định giữ các tệp tin là **Server Components** để tối ưu hóa SEO và tải trang lần đầu siêu nhanh.
  - Chỉ sử dụng `"use client";` đối với các trang/thành phần chứa xử lý sự kiện của người dùng (`useState`, `useEffect`, `useSearchParams`, vẽ biểu đồ Recharts).
* **Tránh lỗi Hydration Mismatch (Bất tương đồng giao diện Server-Client)**:
  - Các thành phần động phụ thuộc vào kích thước màn hình hoặc dữ liệu cục bộ (như biểu đồ Recharts, kiểm tra trạng thái login trong localStorage) bắt buộc phải bọc trong một cờ kiểm tra gắn kết (`mounted`) của React:
  ```typescript
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  // Chỉ render thành phần client sau khi mounted là true
  if (!mounted) return <Loader />;
  ```

---

## 3. TIÊU CHUẨN DI ĐỘNG & PWA (PROGRESSIVE WEB APP STANDARDS)

Để Next.js hoạt động như một ứng dụng di động bản địa chất lượng cao trên cả Android & iOS:

* **Tối ưu hóa điểm chạm (Touch Targets)**:
  - Mọi nút bấm, liên kết tương tác trên giao diện di động bắt buộc phải có kích thước tối thiểu là **44px x 44px** để ngăn chặn nhấn nhầm.
* **Bảo vệ Vùng An Toàn (Safe Area Insets)**:
  - Sử dụng cấu hình CSS `viewport-fit=cover` để giao diện không bị che bởi tai thỏ (notch) trên iPhone 15 hoặc thanh điều hướng ảo trên các dòng máy Android.
* **Cấu hình Manifest chuẩn chỉ**:
  - Tệp [manifest.json](file:///c:/Code/Project/price-compare/web/public/manifest.json) khai báo rõ trạng thái hiển thị `"display": "standalone"` để giấu thanh địa chỉ trình duyệt, mang lại cảm giác ứng dụng thực thụ.
* **Ngoại tuyến thông minh (Offline Resiliency)**:
  - Service Worker [sw.js](file:///c:/Code/Project/price-compare/web/public/sw.js) lưu cache tài nguyên lõi để đảm bảo ngay cả khi ngắt kết nối mạng, người dùng vẫn xem được các sản phẩm đã lưu trữ hoặc trang thông báo trạng thái thay vì lỗi Chrome "Khủng long mất mạng".

---

## 4. QUY TẮC PHÁT TRIỂN TYPESCRIPT (TYPES & PROXIES)

* **Khai báo kiểu dữ liệu tuyệt đối**: Không được phép lạm dụng kiểu `any`. Mọi phản hồi từ API hoặc payload của tracker bắt buộc phải có interface định nghĩa rõ ràng.
* **Proxy gọi API**: Frontend không được phép gọi trực tiếp các API cào dữ liệu của bên thứ ba để tránh CORS. Toàn bộ yêu cầu phải đi qua API Route của Next.js hoặc proxy đến Backend NestJS.
