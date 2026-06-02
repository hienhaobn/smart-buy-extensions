"use client";

import React from 'react';
import { Chrome } from 'lucide-react';

export const ExtensionPromo: React.FC = () => {
  const handleDownload = () => {
    alert(
      "Zip source code Extension nằm ở thư mục /extension. Hãy mở chrome://extensions, bật Developer Mode rồi chọn Load Unpacked chọn thư mục /extension này."
    );
  };

  return (
    <section
      id="download-extension"
      className="w-full p-8 md:p-12 rounded-3xl glass-card border border-violet-500/15 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 animate-fade-in"
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] aspect-square bg-violet-600/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="flex flex-col gap-4 max-w-xl text-center md:text-left z-10">
        <div className="inline-flex max-w-max mx-auto md:mx-0 items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 text-violet-300 text-xs font-semibold border border-violet-500/20 uppercase tracking-widest">
          <Chrome className="w-3.5 h-3.5" />
          <span>Tiện ích Chrome Extension</span>
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold font-display text-white">
          Bôi đen & Phân tích giá ngay tại chỗ
        </h2>
        <p className="text-slate-400 text-sm leading-relaxed">
          Không cần rời tab mua sắm. Chỉ cần quét chuột qua giá tiền trên bất kỳ sàn nào, Extension sẽ tự động phân tích và hiện pop-up so sánh ngay lập tức. Tiết kiệm tối đa thời gian.
        </p>
        <div className="flex flex-col sm:flex-row items-center gap-4 mt-2">
          <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold bg-white/5 border border-white/10 rounded-xl py-2 px-3">
            <span className="w-5 h-5 rounded-full bg-violet-600 text-white flex items-center justify-center font-bold">1</span>
            Tải zip extension
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold bg-white/5 border border-white/10 rounded-xl py-2 px-3">
            <span className="w-5 h-5 rounded-full bg-violet-600 text-white flex items-center justify-center font-bold">2</span>
            Kéo thả vào chrome://extensions
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 items-center z-10 shrink-0">
        <button
          onClick={handleDownload}
          className="w-full sm:w-auto bg-violet-600 hover:bg-violet-500 text-white font-bold py-4 px-8 rounded-2xl flex items-center justify-center gap-2 transition-all duration-300 hover:-translate-y-1 shadow-neon"
        >
          <Chrome className="w-5 h-5" />
          Tải Chrome Extension
        </button>
        <span className="text-[10px] text-slate-500 font-medium">Hoàn toàn miễn phí • Không quảng cáo</span>
      </div>
    </section>
  );
};
