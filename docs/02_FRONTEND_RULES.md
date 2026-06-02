# Quy Tắc Kiến Trúc Frontend (Next.js & Extension)

## 1. Công Nghệ Core
- **Framework:** Next.js 14 (App Router) + React 18.
- **Styling:** Tailwind CSS + Kính mờ (Glassmorphism). Hạn chế CSS thuần túy ngoài globals.
- **Biểu Đồ:** Recharts (Bắt buộc dùng Dynamic Import với `{ ssr: false }` để tránh lỗi Hydration).

## 2. Tiêu Chuẩn UI/UX (Aesthetics)
- **Màu Sắc Thương Hiệu:** `Vibrant Violet (#8b5cf6)` và `Emerald Green (#34d399)` cho những deal tốt.
- **Animation:** Mọi chuyển động phải có animation mượt (Fade-in, Slide-up, Hover-scale) qua các class Tailwind như `animate-fade-in`, `transition-all`.
- **Responsive:** Phải test kỹ từ kích thước 320px (Mobile hẹp) đến 1920px (Desktop rộng).

## 3. Extension (Chrome/Edge)
- Không block main thread của trình duyệt người dùng.
- CSS inject phải được wrap trong class tiền tố `.rechua-*` để tránh xung đột với style của website gốc (ví dụ Shopee/Tiki).
- **Communication:** Giao tiếp giữa `background.js` và `content.js` phải thông qua Message Passing gọn nhẹ.

## 4. PWA (Progressive Web App)
- File `manifest.json` cần cấu hình `display: standalone` và theme color phù hợp để mang lại trải nghiệm như Native App trên iOS/Android.
- Bắt buộc phải có fallback Icon cho mọi thiết bị.
