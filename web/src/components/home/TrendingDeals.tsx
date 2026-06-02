"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { TrendingDown } from 'lucide-react';
import { ProductCard } from '../ui/ProductCard';
import { HOT_DEALS } from '@/mocks/deals';

export const TrendingDeals: React.FC = () => {
  const router = useRouter();

  return (
    <section className="w-full flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold font-display text-white flex items-center gap-2">
          <TrendingDown className="w-5 h-5 text-emerald-400" />
          🔥 Deals giảm giá kịch sàn hôm nay
        </h2>
        <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider hidden sm:inline">
          Cập nhật 5 phút trước
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {HOT_DEALS.map((deal) => (
          <ProductCard
            key={deal.id}
            id={deal.id}
            title={deal.title}
            price={deal.price}
            oldPrice={deal.oldPrice}
            drop={deal.drop}
            platform={deal.platform}
            badge={deal.badge}
            image={deal.image}
            onClick={() => router.push(`/product/${deal.id}`)}
          />
        ))}
      </div>
    </section>
  );
};
