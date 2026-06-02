export interface MockDeal {
  id: string;
  title: string;
  price: string;
  oldPrice: string;
  drop: string;
  platform: string;
  badge: string;
  image: string;
}

export const HOT_DEALS: MockDeal[] = [
  {
    id: "iphone-15-pro",
    title: "iPhone 15 Pro 128GB - Chính hãng VN/A",
    price: "24.890.000đ",
    oldPrice: "28.990.000đ",
    drop: "-14%",
    platform: "Shopee",
    badge: "Rẻ nhất lịch sử",
    image: "📱"
  },
  {
    id: "sony-wh-1000xm5",
    title: "Tai nghe chống ồn Sony WH-1000XM5",
    price: "6.490.000đ",
    oldPrice: "8.490.000đ",
    drop: "-23%",
    platform: "Lazada",
    badge: "Deal rất tốt",
    image: "🎧"
  },
  {
    id: "keychron-k2-pro",
    title: "Bàn phím cơ Keychron K2 Pro QMK/VIA",
    price: "2.100.000đ",
    oldPrice: "2.800.000đ",
    drop: "-25%",
    platform: "Tiki",
    badge: "Giá đáy 3 tháng",
    image: "⌨️"
  }
];
