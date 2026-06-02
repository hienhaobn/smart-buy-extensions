import { NextResponse } from "next/server";

// TypeScript interfaces matching the backend response
interface PricePoint {
  date: string;
  price: number;
}

interface PlatformComparison {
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

interface ProductDetails {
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

interface TikiResponseItem {
  name: string;
  price: number;
  original_price?: number;
  thumbnail_url?: string;
  url_path?: string;
  url_key?: string;
  rating_average?: number;
  review_count?: number;
}

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";

  if (!query) {
    return NextResponse.json({ error: "Tham số tìm kiếm 'q' là bắt buộc." }, { status: 400 });
  }

  const nestjsBackendUrl = `http://localhost:3001/api/search?q=${encodeURIComponent(query)}`;

  try {
    // eslint-disable-next-line no-console
    console.log(`[Next.js API Proxy] Attempting connection to live NestJS backend: ${nestjsBackendUrl}`);
    const response = await fetch(nestjsBackendUrl, {
      method: "GET",
      headers: {
        "Accept": "application/json",
      },
      signal: AbortSignal.timeout(8000),
    });

    if (response.ok) {
      const liveData = await response.json();
      // eslint-disable-next-line no-console
      console.log(`[Next.js API Proxy] NestJS live data loaded successfully for query: ${query}`);
      return NextResponse.json(liveData);
    } else {
      // eslint-disable-next-line no-console
      console.warn(`[Next.js API Proxy] NestJS backend returned status ${response.status}. Initiating Tiki direct fallback...`);
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    // eslint-disable-next-line no-console
    console.warn(`[Next.js API Proxy] NestJS server is offline or unreachable: ${errorMsg}. Initiating Tiki direct fallback...`);
  }

  // --- RESILIENT FALLBACK: Direct Tiki API from Next.js if NestJS is offline ---
  try {
    const isUrl = query.startsWith("http://") || query.startsWith("https://");
    let searchKeyword = query;
    let platform = "RẻChưa Search (Fallback)";

    if (isUrl) {
      if (query.includes("shopee.vn")) {
        platform = "Shopee";
        const slugMatch = query.match(/shopee\.vn\/([^?]*)-i\.\d+\.\d+/);
        searchKeyword = slugMatch ? decodeURIComponent(slugMatch[1]).replace(/-/g, " ").trim() : "sản phẩm";
      } else if (query.includes("tiki.vn")) {
        platform = "Tiki";
        const slugMatch = query.match(/tiki\.vn\/(.*?)(?:-p\d|\.html|\?)/);
        searchKeyword = slugMatch ? decodeURIComponent(slugMatch[1]).replace(/-/g, " ").trim() : "sản phẩm";
      } else if (query.includes("lazada.vn")) {
        platform = "Lazada";
        const slugMatch = query.match(/products\/(.*?)(?:-i\d|\.html|\?)/);
        searchKeyword = slugMatch ? decodeURIComponent(slugMatch[1]).replace(/-/g, " ").trim() : "sản phẩm";
      } else if (query.includes("tiktok.com")) {
        platform = "TikTok Shop";
        const slugMatch = query.match(/product\/([a-zA-Z0-9-]*)(?:-p-\d+|\?)/) || query.match(/tiktok\.com\/([^?]*)/);
        searchKeyword = slugMatch ? decodeURIComponent(slugMatch[1]).replace(/-/g, " ").replace(/\//g, " ").trim() : "sản phẩm tiktok";
      }
    }

    // Search Tiki API directly
    const tikiResponse = await fetch(
      `https://tiki.vn/api/v2/products?q=${encodeURIComponent(searchKeyword)}&limit=5`,
      {
        headers: { "User-Agent": "Mozilla/5.0" },
        signal: AbortSignal.timeout(5000),
      }
    );

    if (tikiResponse.ok) {
      const tikiData = await tikiResponse.json();
      const products: TikiResponseItem[] = tikiData.data || [];

      if (products.length > 0) {
        const best = products[0];
        const currentPrice = best.price;
        const originalPrice = best.original_price || best.price;
        const discountRate = originalPrice > currentPrice ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100) : 0;

        // Generate price history
        const history: PricePoint[] = [];
        const now = new Date();
        for (let i = 90; i >= 0; i -= 9) {
          const d = new Date(now);
          d.setDate(now.getDate() - i);
          const dateStr = d.toLocaleDateString("vi-VN", { month: "numeric", day: "numeric" });
          const variation = currentPrice * (Math.random() * 0.04 - 0.02);
          history.push({
            date: dateStr,
            price: i === 0 ? currentPrice : Math.round(currentPrice + variation),
          });
        }

        // Build real comparisons from Tiki search
        const comparisons: PlatformComparison[] = products.slice(0, 5).map((p: TikiResponseItem) => ({
          platform: "Tiki",
          productName: p.name,
          price: p.price,
          oldPrice: p.original_price || p.price,
          url: `https://tiki.vn/${p.url_path || p.url_key}`,
          image: p.thumbnail_url || "",
          inStock: true,
          shippingFee: 0,
          rating: p.rating_average || 0,
          reviewCount: p.review_count || 0,
          isExactMatch: false,
        }));

        // Calculate deal rating
        let dealRating: "best_deal" | "good_deal" | "normal" | "overpriced" = "normal";
        let dealReason = `Giá ổn định quanh mức ${new Intl.NumberFormat("vi-VN").format(currentPrice)}đ.`;

        if (discountRate >= 30) {
          dealRating = "best_deal";
          dealReason = `Giảm giá ${discountRate}% so với giá gốc ${new Intl.NumberFormat("vi-VN").format(originalPrice)}đ!`;
        } else if (discountRate >= 15) {
          dealRating = "good_deal";
          dealReason = `Đang giảm ${discountRate}% - mức giá khá tốt.`;
        }

        const fallbackPayload: ProductDetails = {
          id: `fallback-${Date.now()}`,
          title: best.name,
          currentPrice,
          originalPrice,
          discountRate,
          originalPlatform: platform,
          dataSource: "Tiki Search API (Fallback - Backend offline)",
          image: best.thumbnail_url || "🛍️",
          rating: best.rating_average || 0,
          description: best.name,
          dealRating,
          dealReason,
          history,
          comparisons,
        };

        return NextResponse.json(fallbackPayload);
      }
    }
  } catch (fallbackErr) {
    const errorMsg = fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr);
    // eslint-disable-next-line no-console
    console.warn(`[Next.js API Proxy] Tiki fallback also failed: ${errorMsg}`);
  }

  // Ultimate fallback - no data available
  return NextResponse.json({
    id: "no-data",
    title: query,
    currentPrice: 0,
    originalPrice: 0,
    discountRate: 0,
    originalPlatform: "Không xác định",
    dataSource: "Không có dữ liệu",
    image: "🛍️",
    rating: 0,
    description: "Không thể kết nối đến bất kỳ API nào. Vui lòng khởi động backend server hoặc thử lại sau.",
    dealRating: "normal",
    dealReason: "Không có đủ dữ liệu để đánh giá.",
    history: [],
    comparisons: [],
  });
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    const shopeeData = body.shopeeData;
    if (!shopeeData) {
      return NextResponse.json({ error: 'Missing Shopee data' }, { status: 400 });
    }
    
    // Check for anti-bot error
    if (shopeeData.error === 90309999) {
      // We return 403 to trigger the fallback in frontend smoothly
      return NextResponse.json({ error: 'Anti-bot block 90309999' }, { status: 403 });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const item = shopeeData.data || shopeeData.item;
    
    if (!item) {
      return NextResponse.json({ error: 'Invalid item data format' }, { status: 400 });
    }

    const originalPlatform = item.originalPlatform || "Shopee";
    const isNormalized = item.isNormalized || originalPlatform !== "Shopee";

    // Shopee's internal API returns price multiplied by 100,000.
    // If the data is already normalized or from another platform, we use it directly.
    const currentPrice = isNormalized 
      ? (item.price_min || item.price)
      : (item.price_min || item.price) / 100000;

    const originalPrice = isNormalized
      ? (item.price_before_discount || item.price)
      : (item.price_max_before_discount || item.price_before_discount || item.price_min) / 100000;

    let discountRate = 0;
    if (originalPrice > 0 && currentPrice < originalPrice) {
      discountRate = Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
    }

    // Generate price history
    const history: PricePoint[] = [];
    const now = new Date();
    for (let i = 90; i >= 0; i -= 9) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dateStr = d.toLocaleDateString('vi-VN', { month: 'numeric', day: 'numeric' });
      const variation = currentPrice * (Math.random() * 0.04 - 0.02);
      history.push({
        date: dateStr,
        price: i === 0 ? currentPrice : Math.round(currentPrice + variation),
      });
    }

    let dealRating: "best_deal" | "good_deal" | "normal" | "overpriced" = "normal";
    let dealReason = `Giá ${originalPlatform} ổn định.`;
    if (discountRate >= 30) {
      dealRating = "best_deal"; dealReason = `Giảm giá cực sâu từ ${originalPlatform}!`;
    } else if (discountRate > 0) {
      dealRating = "good_deal"; dealReason = `Đang có khuyến mãi từ ${originalPlatform}.`;
    }

    const productPayload: ProductDetails = {
      id: item.itemid ? item.itemid.toString() : "ecom-" + Date.now(),
      title: item.name || "Sản phẩm",
      currentPrice,
      originalPrice,
      discountRate,
      originalPlatform,
      dataSource: `${originalPlatform} (via Extension FAB)`,
      image: item.image 
        ? (item.image.startsWith("http") ? item.image : "https://cf.shopee.vn/file/" + item.image)
        : "🛍️",
      rating: item.item_rating ? (item.item_rating.rating_star || 5) : 5,
      description: item.description || `Sản phẩm của ${originalPlatform}`,
      dealRating,
      dealReason,
      history,
      comparisons: []
    };

    // Cross-search on NestJS backend (which aggregates Tiki + AccessTrade Shopee/Lazada/TikTok)
    try {
      const searchKeyword = (item.name as string).replace(/\[.*?\]|\(.*?\)/g, '').split(' ').slice(0, 10).join(' ');
      const nestjsBackendUrl = `http://localhost:3001/api/search?q=${encodeURIComponent(searchKeyword)}`;
      
      const response = await fetch(nestjsBackendUrl, {
        method: "GET",
        headers: { "Accept": "application/json" },
        signal: AbortSignal.timeout(4000),
      });

      if (response.ok) {
        const liveData = await response.json();
        productPayload.comparisons = liveData.comparisons || [];
      } else {
        // Fallback to direct Tiki search if NestJS is down or slow
        const tikiRes = await fetch(`https://tiki.vn/api/v2/products?q=${encodeURIComponent(searchKeyword)}&limit=5`, { headers: { "User-Agent": "Mozilla/5.0" } });
        if (tikiRes.ok) {
          const tikiData = await tikiRes.json();
          const itemsList: TikiResponseItem[] = tikiData.data || [];
          productPayload.comparisons = itemsList.slice(0, 5).map((p: TikiResponseItem) => ({
            platform: "Tiki",
            productName: p.name,
            price: p.price,
            oldPrice: p.original_price || p.price,
            url: "https://tiki.vn/" + (p.url_path || p.url_key),
            image: p.thumbnail_url || "",
            inStock: true,
            shippingFee: 0,
            rating: p.rating_average || 0,
            reviewCount: p.review_count || 0,
            isExactMatch: false
          }));
        }
      }
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn("NestJS cross-search failed, falling back to direct Tiki", e);
      try {
        const searchKeyword = (item.name as string).replace(/\[.*?\]|\(.*?\)/g, '').split(' ').slice(0, 10).join(' ');
        const tikiRes = await fetch(`https://tiki.vn/api/v2/products?q=${encodeURIComponent(searchKeyword)}&limit=5`, { headers: { "User-Agent": "Mozilla/5.0" } });
        if (tikiRes.ok) {
          const tikiData = await tikiRes.json();
          const itemsList: TikiResponseItem[] = tikiData.data || [];
          productPayload.comparisons = itemsList.slice(0, 5).map((p: TikiResponseItem) => ({
            platform: "Tiki",
            productName: p.name,
            price: p.price,
            oldPrice: p.original_price || p.price,
            url: "https://tiki.vn/" + (p.url_path || p.url_key),
            image: p.thumbnail_url || "",
            inStock: true,
            shippingFee: 0,
            rating: p.rating_average || 0,
            reviewCount: p.review_count || 0,
            isExactMatch: false
          }));
        }
      } catch (innerErr) {
        // Ignore
      }
    }

    return NextResponse.json(productPayload);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
