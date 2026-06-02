export interface PricePoint {
  date: string;
  price: number;
}

export interface PlatformComparison {
  platform: string;
  productName: string;
  price: number;
  oldPrice: number;
  url: string;
  image: string;
  inStock: boolean;
  shippingFee: number;
  rating: number;
  reviewCount: number;
  isExactMatch: boolean;
}

export interface ProductDetails {
  id: string;
  title: string;
  currentPrice: number;
  originalPrice: number;
  discountRate: number;
  originalPlatform: string;
  dataSource: string;
  image: string;
  rating: number;
  description: string;
  dealRating: "best_deal" | "good_deal" | "normal" | "overpriced";
  dealReason: string;
  history: PricePoint[];
  comparisons: PlatformComparison[];
}

export interface TikiProduct {
  id: number;
  name: string;
  price: number;
  original_price: number;
  discount_rate: number;
  thumbnail_url: string;
  url_key: string;
  url_path: string;
  rating_average: number;
  review_count: number;
  short_description?: string;
  seller_name?: string;
}

export interface ScrapedProductData {
  title: string;
  price: number;
  originalPrice: number;
  discountRate: number;
  image: string;
  rating: number;
  description: string;
}
