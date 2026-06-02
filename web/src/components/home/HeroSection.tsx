"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Sparkles, ArrowRight, CheckCircle } from 'lucide-react';

export const HeroSection: React.FC = () => {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <section className="w-full max-w-4xl text-center flex flex-col items-center gap-6 mt-6 md:mt-12 animate-fade-in">
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold uppercase tracking-wider animate-pulse">
        <Sparkles className="w-3.5 h-3.5" />
        <span>Thông minh • Nhanh chóng • Độc lập</span>
      </div>

      <h1 className="text-4xl md:text-6xl font-extrabold font-display leading-[1.1] tracking-tight text-white">
        Giá này có <span className="gradient-text">rẻ thật không?</span>
      </h1>

      <p className="text-slate-400 text-base md:text-lg max-w-2xl leading-relaxed">
        Dán link sản phẩm Shopee, Tiki, Lazada hoặc gõ tên sản phẩm cần mua. Chúng tôi tự động phân tích lịch sử giá thực và so sánh chéo để bạn luôn mua với giá tốt nhất!
      </p>

      <form
        onSubmit={handleSearch}
        className="w-full max-w-2xl mt-4 relative flex items-center p-1.5 rounded-2xl glass-input group"
      >
        <Search className="w-5 h-5 text-slate-500 ml-3 group-focus-within:text-violet-400 transition-colors" />
        <input
          type="text"
          placeholder="Dán link sản phẩm Shopee, Lazada, Tiki hoặc tên sản phẩm..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-transparent border-none outline-none py-3 px-3 text-sm md:text-base text-white placeholder-slate-500"
        />
        <button
          type="submit"
          className="bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold py-2.5 px-6 rounded-xl flex items-center gap-1.5 transition-all duration-200 active:scale-95 shadow-neon shrink-0"
        >
          <span>Phân tích</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-center gap-6 md:gap-8 mt-4 text-xs font-semibold text-slate-400 uppercase tracking-widest">
        <span className="flex items-center gap-1">
          <CheckCircle className="w-4 h-4 text-emerald-400" /> Shopee VN
        </span>
        <span className="flex items-center gap-1">
          <CheckCircle className="w-4 h-4 text-emerald-400" /> Lazada VN
        </span>
        <span className="flex items-center gap-1">
          <CheckCircle className="w-4 h-4 text-emerald-400" /> Tiki VN
        </span>
        <span className="flex items-center gap-1">
          <CheckCircle className="w-4 h-4 text-emerald-400" /> Amazon
        </span>
      </div>
    </section>
  );
};
