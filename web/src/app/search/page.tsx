"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { 
  ArrowLeft, 
  Search, 
  TrendingDown, 
  AlertCircle, 
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Star,
  Database
} from "lucide-react";

// Types matching API response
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
  dealRating: "best_deal" | "good_deal" | "normal" | "overpriced";
  dealReason: string;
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

function SearchResultsContent(): React.JSX.Element {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get("q") || "";
  
  const [data, setData] = useState<ProductDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newQuery, setNewQuery] = useState(query);
  const [shopeeIframeUrl, setShopeeIframeUrl] = useState<string | null>(null);

  const fetchResults = async (searchTerm: string): Promise<void> => {
    if (!searchTerm) return;
    setLoading(true);
    setError("");

    // --- EXTENSION BRIDGE FOR SUPPORTED E-COMMERCE SITES ---
    const isSupportedUrl = searchTerm.includes("shopee.vn") ||
                           searchTerm.includes("tiki.vn") ||
                           searchTerm.includes("lazada.vn") ||
                           searchTerm.includes("tiktok.com");

    if (isSupportedUrl) {
      let finalEcomData = null;

      // Helper to call background API
      const fetchFromExtension = async (timeoutMs: number) => {
        return new Promise<BridgeResponseData | null>((resolve) => {
          const timeout = setTimeout(() => resolve(null), timeoutMs);
          const listener = (event: MessageEvent<BridgeMessage>): void => {
            if (event.data && event.data.type === 'RECHUA_SHOPEE_CACHE_RESULT') {
              clearTimeout(timeout);
              window.removeEventListener('message', listener);
              resolve(event.data);
            }
          };
          window.addEventListener('message', listener);
          window.postMessage({ type: 'RECHUA_FETCH_SHOPEE_CACHE', url: searchTerm }, '*');
        });
      };

      try {
        // Step 1: Fast API Fetch (1.5s timeout) from Extension Cache
        const firstTry = await fetchFromExtension(1500);
        if (firstTry && firstTry.success && firstTry.data) {
            finalEcomData = firstTry.data;
        } else if (searchTerm.includes("shopee.vn")) {
            // Step 2: Shopee-specific hidden Iframe Cookie Wakeup flow (2.5s)
            setShopeeIframeUrl(searchTerm);
            const iframePromise = new Promise<BridgeResponseData | null>((resolve) => {
               const timeout = setTimeout(() => resolve(null), 2500); 
               const listener = (event: MessageEvent<BridgeMessage>): void => {
                  if (event.data && event.data.type === 'RECHUA_SHOPEE_POPUP_RESULT') {
                      clearTimeout(timeout);
                      window.removeEventListener('message', listener);
                      resolve(event.data);
                  }
               };
               window.addEventListener('message', listener);
            });
            
            const iframeResponse = await iframePromise;
            setShopeeIframeUrl(null); // Unmount iframe
            
            if (iframeResponse && iframeResponse.success && iframeResponse.data) {
                finalEcomData = iframeResponse.data;
            } else {
                // Step 3: Retry Fast API Fetch now that cookies are warmed up (1.5s timeout)
                const secondTry = await fetchFromExtension(1500);
                if (secondTry && secondTry.success && secondTry.data) {
                    finalEcomData = secondTry.data;
                } else {
                    throw new Error("Shopee đang chặn truy cập tự động. Hãy vào trang sản phẩm Shopee và bấm nút 'So Sánh Giá RẻChưa' ở góc màn hình!");
                }
            }
        }

        console.log("Final Ecom Data from Bridge:", finalEcomData);
        if (finalEcomData) {
          // Send data to our backend POST endpoint
          const res = await fetch('/api/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ shopeeData: { data: finalEcomData } }) // Wrap in { data: ... } to match previous format
          });
          if (res.ok) {
            const json = await res.json() as ProductDetails;
            setData(json);
            setLoading(false);
            return;
          }
        } else if (searchTerm.includes("shopee.vn")) {
           throw new Error("Để lấy giá cực nhanh và chuẩn, hãy vào trang sản phẩm Shopee và ấn nút 'So Sánh Giá RẻChưa' ở góc màn hình nhé!");
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        setError(errorMsg);
        setLoading(false);
        return; // Don't fallback to standard search for Shopee if it failed
      }
    }

    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(searchTerm)}`);
      if (!res.ok) throw new Error("Không thể kết nối máy chủ dữ liệu.");
      const json = await res.json() as ProductDetails;
      setData(json);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Lỗi truy vấn thông tin.";
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (query) {
      setNewQuery(query);
      fetchResults(query).catch((e) => {
        setError(e instanceof Error ? e.message : String(e));
      });
    }
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    if (newQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(newQuery.trim())}`);
    }
  };

  const formatPrice = (p: number): string => {
    if (p === 0) return "N/A";
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(p);
  };

  // Helper for chip styling depending on deal status
  const getDealBadgeStyles = (rating: string): string => {
    switch (rating) {
      case "best_deal":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-neonGreen";
      case "good_deal":
        return "bg-teal-500/10 text-teal-400 border-teal-500/20";
      case "normal":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "overpriced":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse";
      default:
        return "bg-slate-500/10 text-slate-400 border-slate-500/20";
    }
  };

  const getDealBadgeText = (rating: string): string => {
    switch (rating) {
      case "best_deal": return "🔥 Rẻ nhất lịch sử";
      case "good_deal": return "👍 Giá tốt - Nên mua";
      case "normal": return "⚖️ Giá bình ổn";
      case "overpriced": return "⚠️ Đang đắt - Nên chờ";
      default: return "Chưa xác định";
    }
  };

  return (
    <div className="w-full flex flex-col gap-8 animate-fade-in text-white">
      {shopeeIframeUrl && (
        <iframe 
          src={shopeeIframeUrl} 
          style={{ position: 'fixed', top: '-9999px', left: '-9999px', width: '1280px', height: '800px', border: 'none' }} 
          title="hidden-shopee-extractor" 
        />
      )}
      
      {/* Header Back & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <Link 
          href="/" 
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors max-w-max"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại trang chủ</span>
        </Link>

        <form onSubmit={handleSearchSubmit} className="flex-1 max-w-xl relative flex items-center p-1 rounded-xl glass-input">
          <Search className="w-4 h-4 text-slate-500 ml-3" />
          <input 
            type="text" 
            placeholder="Tìm kiếm sản phẩm hoặc dán link khác..."
            value={newQuery}
            onChange={(e) => setNewQuery(e.target.value)}
            className="w-full bg-transparent border-none outline-none py-2 px-3 text-xs md:text-sm text-white placeholder-slate-500 min-w-0"
          />
          <button 
            type="submit"
            className="bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold py-1.5 px-4 rounded-lg shrink-0 transition-colors"
          >
            Tìm
          </button>
        </form>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="w-full py-20 flex flex-col items-center justify-center gap-4">
          <div className="w-12 h-12 rounded-full border-4 border-violet-600/30 border-t-violet-500 animate-spin" />
          <span className="text-sm text-slate-400 font-medium">Đang cào dữ liệu thực tế từ các sàn TMĐT...</span>
        </div>
      ) : error ? (
        <div className="p-6 rounded-2xl glass-card border-red-500/20 flex flex-col items-center justify-center text-center gap-4 py-12">
          <AlertCircle className="w-12 h-12 text-red-400" />
          <h3 className="text-lg font-bold text-white">Xảy ra lỗi tìm kiếm</h3>
          <p className="text-slate-400 text-sm max-w-md">{error}</p>
          <button onClick={() => { fetchResults(query).catch((e) => setError(e instanceof Error ? e.message : String(e))); }} className="text-xs font-bold bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg border border-white/10 text-white transition-colors">
            Thử lại
          </button>
        </div>
      ) : data ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Product Card Panel */}
          <div className="lg:col-span-2 flex flex-col gap-6">
            
            {/* Overview glass container */}
            <div className="p-6 rounded-2xl glass-card flex flex-col sm:flex-row gap-6 relative overflow-hidden">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-darkbg/40 border border-white/5 flex items-center justify-center text-5xl sm:text-6xl shrink-0 overflow-hidden">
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
                  {data.originalPlatform !== "RẻChưa Search" && (
                    <span className="px-2 py-0.5 rounded-lg bg-white/5 border border-white/10 text-[10px] text-slate-400 uppercase tracking-widest">
                      Nguồn: {data.originalPlatform}
                    </span>
                  )}
                </div>

                <h2 className="text-xl md:text-2xl font-bold font-display text-white break-words">{data.title}</h2>
                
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
                
                <p className="text-slate-400 text-xs md:text-sm leading-relaxed">
                  {data.dealReason}
                </p>

                {/* Redirect button to high-fidelity details chart */}
                <Link
                  href={`/product/${data.id}?q=${encodeURIComponent(query)}`}
                  className="max-w-max mt-2 flex items-center gap-1 text-xs font-bold text-violet-400 hover:text-violet-300 border-b border-violet-500/20 hover:border-violet-400 transition-all pb-0.5"
                >
                  <span>Xem biểu đồ lịch sử giá chi tiết & đặt báo động giảm giá</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Platform comparison listing */}
            <div className="flex flex-col gap-4">
              <h3 className="text-lg font-bold font-display text-white flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-emerald-400" />
                Sản phẩm tương tự trên các sàn
              </h3>
              
              {/* Data source badge */}
              <div className="flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-violet-400" />
                <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                  Nguồn dữ liệu: {data.dataSource}
                </span>
              </div>

              <div className="flex flex-col gap-3">
                {data.comparisons.length > 0 ? (
                  data.comparisons.map((comp, idx) => (
                    <div 
                      key={`${comp.platform}-${idx}`}
                      className={`p-4 rounded-xl glass-card flex flex-col gap-3 relative overflow-hidden ${
                        idx === 0 ? "border-emerald-500/30 bg-emerald-500/[0.02]" : ""
                      }`}
                    >
                      {/* Highlight lowest price with badge */}
                      {idx === 0 && (
                        <div className="absolute top-0 right-0 px-3 py-0.5 bg-emerald-500 text-emerald-950 font-extrabold text-[9px] uppercase tracking-wider rounded-bl-lg">
                          Rẻ nhất
                        </div>
                      )}

                      <div className="flex items-start sm:items-center justify-between gap-4 flex-wrap">
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          {/* Product thumbnail */}
                          <div className="w-14 h-14 rounded-lg bg-white/5 flex items-center justify-center overflow-hidden border border-white/10 shrink-0">
                            {comp.image && comp.image.startsWith("http") ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img src={comp.image} alt={comp.productName} className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-sm font-extrabold text-slate-300 uppercase">{comp.platform[0]}</span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-sm font-bold text-white">{comp.platform}</span>
                              {comp.rating > 0 && (
                                <span className="flex items-center gap-0.5 text-[10px] text-amber-400 font-semibold">
                                  <Star className="w-3 h-3 fill-current" />
                                  {comp.rating.toFixed(1)}
                                </span>
                              )}
                              {comp.reviewCount > 0 && (
                                <span className="text-[10px] text-slate-500">({comp.reviewCount} đánh giá)</span>
                              )}
                            </div>
                            <p className="text-xs text-slate-400 font-medium truncate mt-0.5" title={comp.productName}>
                              {comp.productName}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                          <div className="flex flex-col items-end">
                            <span className="text-lg font-black text-emerald-400">{formatPrice(comp.price)}</span>
                            {comp.oldPrice > comp.price && (
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs text-slate-500 line-through font-medium">{formatPrice(comp.oldPrice)}</span>
                                <span className="text-[10px] text-red-400 font-bold">
                                  -{Math.round(((comp.oldPrice - comp.price) / comp.oldPrice) * 100)}%
                                </span>
                              </div>
                            )}
                          </div>

                          <a
                            href={`/out?url=${encodeURIComponent(comp.url)}&platform=${encodeURIComponent(comp.platform)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-white flex items-center gap-1.5 transition-all"
                          >
                            <span>Xem</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-6 rounded-xl glass-card text-center">
                    <p className="text-sm text-slate-400">Không tìm thấy sản phẩm tương tự trên các sàn khác.</p>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Right Panel: Smart Shopping BA Tips */}
          <div className="flex flex-col gap-6">
            
            {/* Safe Shopping Badge */}
            <div className="p-6 rounded-2xl glass-card border-violet-500/10 flex flex-col gap-4">
              <div className="flex items-center gap-2 text-violet-400">
                <ShieldCheck className="w-6 h-6 shrink-0" />
                <h4 className="font-display font-bold text-white text-base">Dữ liệu thật từ API</h4>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed">
                RẻChưa sử dụng API thực tế từ các sàn TMĐT để lấy giá bán, giá gốc, và thông tin sản phẩm. 
                Giá so sánh là từ sản phẩm <strong>tương tự</strong> trên Tiki - không phải cùng một sản phẩm trừ khi ghi rõ.
              </p>
              <div className="flex items-center gap-2 text-[10px] text-slate-500">
                <Database className="w-3 h-3" />
                <span>Cập nhật realtime mỗi lần tìm kiếm</span>
              </div>
            </div>

            {/* Smart Tricks */}
            <div className="p-6 rounded-2xl glass-card flex flex-col gap-4">
              <h4 className="font-display font-bold text-white text-sm uppercase tracking-wider text-slate-300">💡 Mẹo mua sắm thông thái</h4>
              
              <ul className="flex flex-col gap-3.5 text-xs text-slate-400 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500 mt-1.5 shrink-0" />
                  <span>Hãy kiểm tra <strong>phí vận chuyển</strong>. Một số sàn có giá rẻ hơn nhưng phí ship cao hoặc không áp dụng mã giảm giá vận chuyển.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500 mt-1.5 shrink-0" />
                  <span>Xem kỹ số lượng <strong>đánh giá</strong> của shop trước khi click mua. Ưu tiên các shop có gắn thẻ Shopee Mall, LazMall hoặc Tiki chính hãng.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-500 mt-1.5 shrink-0" />
                  <span>Giá so sánh hiển thị là từ <strong>sản phẩm tương tự</strong> trên Tiki. Hãy click &quot;Xem&quot; để kiểm tra chính xác trước khi mua.</span>
                </li>
              </ul>
            </div>

          </div>

        </div>
      ) : (
        <div className="w-full py-16 text-center text-slate-500 font-medium text-sm">
          Không tìm thấy thông tin sản phẩm này. Hãy thử nhập tên thương hiệu hoặc dán một đường link TMĐT chuẩn.
        </div>
      )}

    </div>
  );
}

export default function SearchResults(): React.JSX.Element {
  return (
    <Suspense fallback={<div className="w-full h-screen flex items-center justify-center text-white">Đang tải dữ liệu...</div>}>
      <SearchResultsContent />
    </Suspense>
  );
}
