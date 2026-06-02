"use client";

import { useParams, useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import { 
  ArrowLeft, 
  Bookmark, 
  BookmarkCheck, 
  Bell, 
  Share2, 
  Info,
  LineChart as LineIcon,
  Database,
  ExternalLink,
  Star
} from "lucide-react";

// Dynamically import Recharts to avoid SSR hydration issues
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";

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

interface BridgeResponseData {
  success?: boolean;
  data?: unknown;
}

interface BridgeMessage {
  type: string;
  data?: BridgeResponseData;
}


export default function ProductDetail() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = params.id as string;
  const q = searchParams.get("q") || id;

  const [data, setData] = useState<ProductDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);

  // Alert tracking state
  const [targetPrice, setTargetPrice] = useState("");
  const [contactMethod, setContactMethod] = useState("email");
  const [contactValue, setContactValue] = useState("");
  const [isTracked, setIsTracked] = useState(false);
  const [trackSuccess, setTrackSuccess] = useState(false);
  const [timeRange, setTimeRange] = useState<"30" | "90" | "365">("90");

  useEffect(() => {
    setMounted(true);
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError("");

    // --- EXTENSION BRIDGE FOR SHOPEE ---
    if (q.includes("shopee.vn")) {
      const bridgePromise = new Promise<BridgeResponseData | null>((resolve) => {
        const timeout = setTimeout(() => resolve(null), 3000); // 3s timeout

        const listener = (event: MessageEvent<BridgeMessage>): void => {
          if (event.data && event.data.type === 'RECHUA_SHOPEE_RESULT') {
            clearTimeout(timeout);
            window.removeEventListener('message', listener);
            resolve(event.data.data || null);
          }
        };
        window.addEventListener('message', listener);
        window.postMessage({ type: 'RECHUA_FETCH_SHOPEE', url: q }, '*');
      });

      try {
        const bridgeResponse = await bridgePromise;
        if (bridgeResponse && bridgeResponse.success && bridgeResponse.data) {
          const res = await fetch('/api/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ shopeeData: bridgeResponse.data })
          });
          if (res.ok) {
            const json = await res.json() as ProductDetails;
            setData(json);

            // Check if item is already tracked in localStorage
            const trackedItems = JSON.parse(localStorage.getItem("tracked_products") || "[]");
            interface TrackedItemShort {
              id: string;
            }
            const isAlreadyTracked = trackedItems.some((item: TrackedItemShort) => item.id === json.id);
            setIsTracked(isAlreadyTracked);
            setTargetPrice(Math.round(json.currentPrice * 0.9).toString());
            
            setLoading(false);
            return;
          }
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        // eslint-disable-next-line no-console
        console.warn("Extension bridge failed, falling back to server...", errorMsg);
      }
    }

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      if (!res.ok) throw new Error("Không lấy được thông tin chi tiết.");
      const json = await res.json() as ProductDetails;
      setData(json);

      // Check if item is already tracked in localStorage
      const trackedItems = JSON.parse(localStorage.getItem("tracked_products") || "[]");
      interface TrackedItemShort {
        id: string;
      }
      const isAlreadyTracked = trackedItems.some((item: TrackedItemShort) => item.id === json.id);
      setIsTracked(isAlreadyTracked);

      // Default target price to 10% lower than current price
      setTargetPrice(Math.round(json.currentPrice * 0.9).toString());
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Lỗi nạp dữ liệu.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    if (q) {
      fetchData();
    }
  }, [q, fetchData]);

  const handleTrackPrice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!data) return;

    const trackerPayload = {
      id: data.id,
      title: data.title,
      price: data.currentPrice,
      targetPrice: parseFloat(targetPrice),
      image: data.image,
      dealRating: data.dealRating,
      contactMethod,
      contactValue,
      addedAt: new Date().toLocaleDateString("vi-VN")
    };

    const existingTrackers = JSON.parse(localStorage.getItem("tracked_products") || "[]");
    
    if (isTracked) {
      // Remove
      interface TrackedItemShort {
        id: string;
      }
      const filtered = existingTrackers.filter((item: TrackedItemShort) => item.id !== data.id);
      localStorage.setItem("tracked_products", JSON.stringify(filtered));
      setIsTracked(false);
    } else {
      // Add
      existingTrackers.push(trackerPayload);
      localStorage.setItem("tracked_products", JSON.stringify(existingTrackers));
      setIsTracked(true);
      setTrackSuccess(true);
      setTimeout(() => setTrackSuccess(false), 3000);
    }
  };

  const formatPrice = (p: number) => {
    if (p === 0) return "N/A";
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(p);
  };

  // Chart computations
  const getMinPrice = () => {
    if (!data || !data.history.length) return 0;
    return Math.min(...data.history.map(h => h.price));
  };

  const getMaxPrice = () => {
    if (!data || !data.history.length) return 0;
    return Math.max(...data.history.map(h => h.price));
  };

  const getAvgPrice = () => {
    if (!data || !data.history.length) return 0;
    const total = data.history.reduce((sum, h) => sum + h.price, 0);
    return Math.round(total / data.history.length);
  };

  const getPriceDifference = () => {
    if (!data) return { value: 0, percentage: 0, isHigher: false };
    const avg = getAvgPrice();
    if (avg === 0) return { value: 0, percentage: 0, isHigher: false };
    const diff = data.currentPrice - avg;
    const pct = (diff / avg) * 100;
    return {
      value: diff,
      percentage: parseFloat(pct.toFixed(1)),
      isHigher: diff > 0
    };
  };

  // Style chips helper
  const getDealBadgeStyles = (rating: string) => {
    switch (rating) {
      case "best_deal": return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-neonGreen";
      case "good_deal": return "bg-teal-500/10 text-teal-400 border-teal-500/20";
      case "normal": return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "overpriced": return "bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse";
      default: return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    }
  };

  const getDealBadgeText = (rating: string) => {
    switch (rating) {
      case "best_deal": return "🔥 Rẻ Nhất Lịch Sử";
      case "good_deal": return "👍 Giá Tốt - Nên Mua";
      case "normal": return "⚖️ Giá Bình Ổn";
      case "overpriced": return "⚠️ Đang Đắt - Đợi Thêm";
      default: return "Chưa xác định";
    }
  };

  const diffMetrics = data ? getPriceDifference() : null;

  const getFilteredHistory = () => {
    if (!data || !data.history.length) return [];
    if (timeRange === "30") {
      return data.history.slice(-3); // Last 30 days
    }
    if (timeRange === "365") {
      // Map to 1 year
      return data.history.map((h, idx) => {
        const d = new Date();
        d.setMonth(d.getMonth() - (9 - idx));
        return {
          date: `T${d.getMonth() + 1}`,
          price: h.price
        };
      });
    }
    return data.history; // 90 days
  };

  return (
    <div className="w-full flex flex-col gap-8 animate-fade-in">
      
      {/* Back Button */}
      <div>
        <button 
          onClick={() => router.back()} 
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại kết quả tìm kiếm</span>
        </button>
      </div>

      {loading ? (
        <div className="w-full py-20 flex flex-col items-center justify-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-violet-600/30 border-t-violet-500 animate-spin" />
          <span className="text-sm text-slate-400 font-medium">Đang nạp phân tích biểu đồ nâng cao...</span>
        </div>
      ) : error || !data ? (
        <div className="p-6 rounded-2xl glass-card flex flex-col items-center justify-center text-center gap-4 py-12">
          <Info className="w-12 h-12 text-slate-500" />
          <h3 className="text-lg font-bold text-white">Không lấy được dữ liệu chi tiết</h3>
          <p className="text-slate-400 text-sm">{error || "Sản phẩm không tồn tại."}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Visual Panels & Charts */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Header Product Details */}
            <div className="p-6 rounded-2xl glass-card flex flex-col sm:flex-row gap-6 relative overflow-hidden">
              <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-2xl bg-darkbg/40 border border-white/5 flex items-center justify-center text-5xl shrink-0 overflow-hidden">
                {data.image.startsWith("http") ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={data.image} alt={data.title} className="w-full h-full object-cover" />
                ) : (
                  data.image
                )}
              </div>

              <div className="flex flex-col gap-3 justify-center min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-lg border text-xs font-bold uppercase tracking-wider ${getDealBadgeStyles(data.dealRating)}`}>
                    {getDealBadgeText(data.dealRating)}
                  </span>
                  <span className="px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                    {data.originalPlatform}
                  </span>
                </div>
                <h1 className="text-xl md:text-2xl font-bold font-display text-white break-words">{data.title}</h1>
                
                {/* Price display with discount */}
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-2xl font-black text-emerald-400">{formatPrice(data.currentPrice)}</span>
                  {data.originalPrice > data.currentPrice && (
                    <>
                      <span className="text-sm text-slate-500 line-through font-medium">{formatPrice(data.originalPrice)}</span>
                      <span className="px-2 py-0.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold">
                        -{data.discountRate}%
                      </span>
                    </>
                  )}
                </div>
                
                <p className="text-slate-400 text-xs md:text-sm leading-relaxed">{data.description}</p>
                
                {/* Data source */}
                <div className="flex items-center gap-2 text-[10px] text-slate-500">
                  <Database className="w-3 h-3 text-violet-400" />
                  <span>{data.dataSource}</span>
                </div>
              </div>
            </div>

            {/* Price Metrics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl glass-card flex flex-col justify-between gap-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Hiện tại</span>
                <span className="text-lg font-extrabold text-white">{formatPrice(data.currentPrice)}</span>
              </div>
              <div className="p-4 rounded-xl glass-card flex flex-col justify-between gap-1 border-emerald-500/15">
                <span className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold flex items-center gap-1">🏷️ Rẻ nhất</span>
                <span className="text-lg font-extrabold text-emerald-400">{formatPrice(getMinPrice())}</span>
              </div>
              <div className="p-4 rounded-xl glass-card flex flex-col justify-between gap-1 border-red-500/15">
                <span className="text-[10px] text-red-400 uppercase tracking-wider font-semibold">📈 Cao nhất</span>
                <span className="text-lg font-extrabold text-red-300">{formatPrice(getMaxPrice())}</span>
              </div>
              <div className="p-4 rounded-xl glass-card flex flex-col justify-between gap-1">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">⚖️ Trung bình</span>
                <span className="text-lg font-extrabold text-slate-300">{formatPrice(getAvgPrice())}</span>
              </div>
            </div>

            {/* Price Chart Container */}
            {data.history.length > 0 && (
              <div className="p-6 rounded-2xl glass-card flex flex-col gap-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
                      <LineIcon className="w-5 h-5 text-violet-400" />
                      Biểu đồ biến động lịch sử giá
                    </h3>
                    <p className="text-xs text-slate-500">Xu hướng giá ước tính dựa trên dữ liệu hiện tại</p>
                  </div>

                  {/* Time ranges */}
                  <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/5 border border-white/5 max-w-max">
                    <button 
                      onClick={() => setTimeRange("30")}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${timeRange === "30" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"}`}
                    >
                      30 ngày
                    </button>
                    <button 
                      onClick={() => setTimeRange("90")}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${timeRange === "90" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"}`}
                    >
                      90 ngày
                    </button>
                    <button 
                      onClick={() => setTimeRange("365")}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${timeRange === "365" ? "bg-violet-600 text-white" : "text-slate-400 hover:text-white"}`}
                    >
                      1 năm
                    </button>
                  </div>
                </div>

                {/* Render Recharts only on client mount to bypass hydration failures */}
                <div className="w-full h-72">
                  {mounted ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={getFilteredHistory()}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient id="priceGlow" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#232742" vertical={false} />
                        <XAxis 
                          dataKey="date" 
                          stroke="#64748b" 
                          fontSize={10} 
                          tickLine={false} 
                          axisLine={false} 
                        />
                        <YAxis 
                          stroke="#64748b" 
                          fontSize={10} 
                          tickLine={false} 
                          axisLine={false} 
                          tickFormatter={(value) => `${(value / 1000).toLocaleString()}k`}
                        />
                        <Tooltip
                          contentStyle={{
                            background: "#131524",
                            border: "1px solid rgba(255, 255, 255, 0.08)",
                            borderRadius: "12px",
                            color: "#fff",
                            fontSize: "12px"
                          }}
                          formatter={(value: number) => [formatPrice(value), "Giá ước tính"]}
                          labelStyle={{ color: "#94a3b8" }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="price" 
                          stroke="#8b5cf6" 
                          strokeWidth={2.5} 
                          fillOpacity={1} 
                          fill="url(#priceGlow)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                      Đang nạp đồ họa...
                    </div>
                  )}
                </div>

                {/* Analysis note */}
                <div className="p-4 rounded-xl bg-violet-600/5 border border-violet-500/10 flex items-start gap-3">
                  <Info className="w-5 h-5 text-violet-400 mt-0.5 shrink-0" />
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-violet-300 uppercase tracking-widest">Phân tích từ RẻChưa</span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {data.dealReason} {diffMetrics && diffMetrics.percentage !== 0 && (
                        <span>
                          Sản phẩm đang ở mức giá {diffMetrics.isHigher ? "cao hơn" : "thấp hơn"} giá trung bình <strong>{Math.abs(diffMetrics.percentage)}%</strong>. 
                          {diffMetrics.isHigher 
                            ? " Chúng tôi khuyến khích bạn chờ đợi các đợt sale lớn kế tiếp."
                            : " Đây là thời cơ mua sắm rất tốt!"}
                        </span>
                      )}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1 italic">
                      ⚠ Lịch sử giá là ước tính dựa trên giá hiện tại và mức giảm giá. RẻChưa chưa có API lịch sử giá thật.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Comparisons table */}
            <div className="flex flex-col gap-4">
              <h3 className="text-base font-bold font-display text-white">Sản phẩm tương tự trên Tiki</h3>
              <div className="grid grid-cols-1 gap-3">
                {data.comparisons.length > 0 ? (
                  data.comparisons.map((comp, idx) => (
                    <div key={`${comp.platform}-${idx}`} className="p-4 rounded-xl glass-card flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center overflow-hidden border border-white/10 shrink-0">
                          {comp.image && comp.image.startsWith("http") ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={comp.image} alt={comp.productName} className="w-full h-full object-cover" />
                          ) : (
                            <span className="font-bold text-xs text-slate-400">{comp.platform[0]}</span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white">{comp.platform}</span>
                            {comp.rating > 0 && (
                              <span className="flex items-center gap-0.5 text-[10px] text-amber-400 font-semibold">
                                <Star className="w-3 h-3 fill-current" />
                                {comp.rating.toFixed(1)}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 font-medium truncate" title={comp.productName}>{comp.productName}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 shrink-0">
                        <div className="text-right">
                          <span className="text-sm font-extrabold text-emerald-400 block">{formatPrice(comp.price)}</span>
                          {comp.oldPrice > comp.price && (
                            <span className="text-[10px] text-slate-500 line-through font-medium">{formatPrice(comp.oldPrice)}</span>
                          )}
                        </div>
                        <a 
                          href={`/out?url=${encodeURIComponent(comp.url)}&platform=${encodeURIComponent(comp.platform)}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="py-1.5 px-3 rounded-lg bg-white/5 border border-white/10 text-[10px] text-white font-bold hover:bg-white/10 transition-colors flex items-center gap-1"
                        >
                          Xem
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 rounded-xl glass-card text-center">
                    <p className="text-sm text-slate-400">Không tìm thấy sản phẩm tương tự.</p>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Right Panel: Tracker Alert Forms */}
          <div className="flex flex-col gap-6">
            
            {/* High-Tech Price Drop Notification Setup */}
            <div className="p-6 rounded-2xl glass-card border-violet-500/10 flex flex-col gap-4">
              <div className="flex items-center gap-2 text-violet-400">
                <Bell className="w-6 h-6 shrink-0" />
                <h4 className="font-display font-bold text-white text-base">Báo động giảm giá</h4>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed">
                Đăng ký theo dõi và chúng tôi sẽ chủ động ping bạn ngay khi giá sập xuống hoặc bằng mức giá mong muốn của bạn.
              </p>

              {trackSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold animate-slide-up flex items-center gap-1.5">
                  <BookmarkCheck className="w-4 h-4 shrink-0" />
                  Đặt báo động thành công! Đã lưu vào Dashboard.
                </div>
              )}

              <form onSubmit={handleTrackPrice} className="flex flex-col gap-4 mt-2">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Giá mong muốn nhận tin</label>
                  <div className="relative flex items-center p-1 rounded-xl glass-input">
                    <span className="text-xs text-slate-500 ml-2 font-bold font-display">VND</span>
                    <input 
                      type="number"
                      value={targetPrice}
                      onChange={(e) => setTargetPrice(e.target.value)}
                      placeholder="Mức giá mong muốn..."
                      className="w-full bg-transparent border-none outline-none py-1.5 px-2.5 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Phương thức nhận tin</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setContactMethod("email")}
                      className={`py-2 rounded-lg text-xs font-bold transition-all border ${contactMethod === "email" ? "bg-violet-600 text-white border-violet-500" : "bg-white/5 text-slate-400 border-white/5 hover:text-white"}`}
                    >
                      Email
                    </button>
                    <button
                      type="button"
                      onClick={() => setContactMethod("telegram")}
                      className={`py-2 rounded-lg text-xs font-bold transition-all border ${contactMethod === "telegram" ? "bg-violet-600 text-white border-violet-500" : "bg-white/5 text-slate-400 border-white/5 hover:text-white"}`}
                    >
                      Telegram
                    </button>
                    <button
                      type="button"
                      onClick={() => setContactMethod("push")}
                      className={`py-2 rounded-lg text-xs font-bold transition-all border ${contactMethod === "push" ? "bg-violet-600 text-white border-violet-500" : "bg-white/5 text-slate-400 border-white/5 hover:text-white"}`}
                    >
                      Báo PWA
                    </button>
                  </div>
                </div>

                {contactMethod !== "push" && (
                  <div className="flex flex-col gap-1.5 animate-fade-in">
                    <label className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                      {contactMethod === "email" ? "Địa chỉ Email của bạn" : "Tài khoản Telegram (@name)"}
                    </label>
                    <input 
                      type="text"
                      required
                      value={contactValue}
                      onChange={(e) => setContactValue(e.target.value)}
                      placeholder={contactMethod === "email" ? "example@gmail.com" : "@ten_tai_khoan"}
                      className="p-2.5 rounded-xl glass-input text-xs text-white"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className={`w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-300 ${
                    isTracked 
                      ? "bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10" 
                      : "bg-violet-600 hover:bg-violet-500 text-white shadow-neon"
                  }`}
                >
                  {isTracked ? (
                    <>
                      <BookmarkCheck className="w-4 h-4 text-emerald-400" />
                      Hủy theo dõi sản phẩm này
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      Kích hoạt báo động giảm giá
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Quick Share Card */}
            <div className="p-6 rounded-2xl glass-card flex flex-col gap-4">
              <h4 className="font-display font-bold text-white text-xs uppercase tracking-wider text-slate-300">Chia sẻ kèo thơm</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Đồng bọn cũng đang tăm tia sản phẩm này? Chia sẻ ngay bảng so sánh giá để cả hội cùng mua sắm thông thái!
              </p>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  alert("Đã sao chép liên kết chia sẻ!");
                }}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-white flex items-center justify-center gap-1.5 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                Sao chép liên kết chia sẻ
              </button>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
