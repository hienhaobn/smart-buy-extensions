"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Trash2, 
  Sparkles, 
  ChevronRight, 
  ArrowLeft, 
  Smartphone, 
  MessageSquare,
  Play
} from "lucide-react";

interface TrackedProduct {
  id: string;
  title: string;
  price: number;
  targetPrice: number;
  image: string;
  dealRating: string;
  contactMethod: string;
  contactValue: string;
  addedAt: string;
}

export default function TrackerDashboard() {
  const [trackedItems, setTrackedItems] = useState<TrackedProduct[]>([]);
  const [demoStatus, setDemoStatus] = useState<string | null>(null);

  const loadTrackedItems = () => {
    if (typeof window !== "undefined") {
      const items = JSON.parse(localStorage.getItem("tracked_products") || "[]");
      setTrackedItems(items);
    }
  };

  useEffect(() => {
    loadTrackedItems();
  }, []);

  const handleDelete = (id: string) => {
    const updated = trackedItems.filter(item => item.id !== id);
    localStorage.setItem("tracked_products", JSON.stringify(updated));
    setTrackedItems(updated);
  };

  const formatPrice = (p: number) => {
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(p);
  };

  // Simulated Alert Dispatch for testing purposes (Tester Role)
  const triggerDemoNotification = (item: TrackedProduct) => {
    setDemoStatus(`🔔 [Mô phỏng]: Đang gửi tin nhắn cảnh báo qua kênh ${item.contactMethod.toUpperCase()} (${item.contactValue || "Push Device"}) cho sản phẩm "${item.title}". Giá thực hiện đã sập xuống dưới mức mong muốn ${formatPrice(item.targetPrice)}!`);
    
    // Attempt standard web notification if supported and granted
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("🏷️ RẻChưa? - BÁO ĐỘNG GIẢM GIÁ!", {
        body: `Sản phẩm "${item.title}" đã sập giá về mức mong muốn! Click để vào mua ngay.`,
      });
    }

    setTimeout(() => {
      setDemoStatus(null);
    }, 6000);
  };

  const requestBrowserNotification = () => {
    if ("Notification" in window) {
      Notification.requestPermission().then(permission => {
        if (permission === "granted") {
          alert("Tuyệt vời! Bạn đã cấp quyền cho RẻChưa gửi tin nhắn trực tiếp qua PWA.");
        }
      });
    }
  };

  return (
    <div className="w-full flex flex-col gap-8 animate-fade-in">
      
      {/* Header back */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Link 
            href="/" 
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors max-w-max"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Trang chủ</span>
          </Link>
          <h1 className="text-2xl md:text-3xl font-extrabold font-display text-white mt-1">
            Danh sách báo động của tôi
          </h1>
        </div>

        <button 
          onClick={requestBrowserNotification}
          className="max-w-max px-4 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-white flex items-center gap-1.5 transition-colors"
        >
          <Smartphone className="w-4 h-4 text-emerald-400" />
          <span>Bật thông báo đẩy PWA</span>
        </button>
      </div>

      {/* Demo notification alert box */}
      {demoStatus && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold animate-slide-up flex items-start gap-2 shadow-neon">
          <Sparkles className="w-4.5 h-4.5 shrink-0 mt-0.5" />
          <span>{demoStatus}</span>
        </div>
      )}

      {trackedItems.length === 0 ? (
        /* Empty State */
        <div className="p-12 rounded-3xl glass-card text-center flex flex-col items-center gap-6 py-20 border border-white/5">
          <div className="w-16 h-16 rounded-2xl bg-slate-800/40 border border-white/5 flex items-center justify-center text-3xl">
            📭
          </div>
          <div className="flex flex-col gap-2">
            <h3 className="text-lg font-bold text-white">Chưa có sản phẩm theo dõi nào</h3>
            <p className="text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
              Bạn chưa đăng ký nhận thông báo giảm giá cho sản phẩm nào. Dán link sản phẩm ở trang chủ và kích hoạt chuông báo để bắt đầu.
            </p>
          </div>
          <Link 
            href="/"
            className="bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold py-2.5 px-6 rounded-xl transition-colors shadow-neon"
          >
            Tìm kiếm ngay
          </Link>
        </div>
      ) : (
        /* Tracked List Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {trackedItems.map((item) => (
            <div 
              key={item.id}
              className="p-5 rounded-2xl glass-card flex flex-col justify-between gap-4 border border-white/5 relative overflow-hidden group"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-xl bg-darkbg/40 border border-white/5 flex items-center justify-center text-3xl shrink-0">
                  {item.image}
                </div>
                <div className="flex flex-col gap-1.5">
                  <h4 className="text-sm font-bold text-white leading-snug line-clamp-1 group-hover:text-violet-400 transition-colors">
                    {item.title}
                  </h4>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                    <span>Giá lúc thêm: <strong className="text-slate-300 font-semibold">{formatPrice(item.price)}</strong></span>
                    <span>•</span>
                    <span>Thêm ngày: {item.addedAt}</span>
                  </div>
                </div>
              </div>

              {/* Alert details and actions */}
              <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between gap-4">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Mục tiêu cảnh báo</span>
                  <span className="text-sm font-extrabold text-emerald-400">Dưới {formatPrice(item.targetPrice)}</span>
                </div>
                <div className="flex flex-col items-end gap-0.5">
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Kênh nhận</span>
                  <span className="text-xs font-semibold text-slate-300 uppercase flex items-center gap-1">
                    <MessageSquare className="w-3 h-3 text-violet-400" />
                    {item.contactMethod}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 pt-2">
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-white/5 hover:border-red-500/20 transition-all"
                  title="Xóa báo động"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-2">
                  {/* Simulate Test Warning Dispatch button */}
                  <button
                    onClick={() => triggerDemoNotification(item)}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600/10 border border-emerald-500/20 hover:bg-emerald-600/20 text-emerald-400 flex items-center gap-1.5 transition-all"
                    title="Chạy thử nghiệm thông báo từ góc nhìn Tester"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Test alert</span>
                  </button>

                  <Link
                    href={`/product/${item.id}`}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 border border-white/10 text-white flex items-center gap-1.5 transition-all"
                  >
                    <span>Chi tiết</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
}
