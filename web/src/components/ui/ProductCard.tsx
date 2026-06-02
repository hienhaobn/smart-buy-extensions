"use client";

import React from 'react';
import { cn } from '@/lib/utils';

export interface ProductCardProps {
  id: string;
  title: string;
  price: string;
  oldPrice: string;
  drop: string;
  platform: string;
  badge: string;
  image: string;
  onClick?: () => void;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  title,
  price,
  oldPrice,
  drop,
  platform,
  badge,
  image,
  onClick,
  className,
}) => {
  return (
    <div
      onClick={onClick}
      className={cn(
        "p-5 rounded-2xl glass-card cursor-pointer flex flex-col gap-4 group transition-all duration-300 hover:border-violet-500/30",
        className
      )}
    >
      <div className="relative w-full aspect-video rounded-xl bg-darkbg/40 border border-white/5 flex items-center justify-center text-5xl select-none group-hover:scale-105 transition-all duration-300">
        {image}
        <span className="absolute top-2 right-2 px-2.5 py-0.5 rounded-lg bg-emerald-500 text-emerald-950 font-bold text-xs">
          {drop}
        </span>
        <span className="absolute bottom-2 left-2 px-2.5 py-0.5 rounded-lg bg-black/60 text-slate-300 font-medium text-xs border border-white/5 uppercase">
          {platform}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <div className="inline-flex max-w-max px-2 py-0.5 rounded-md bg-violet-500/10 text-violet-300 border border-violet-500/20 text-[10px] font-bold uppercase tracking-wider">
          {badge}
        </div>
        <h4 className="text-sm font-semibold text-white group-hover:text-violet-400 transition-colors line-clamp-1">
          {title}
        </h4>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-emerald-400">{price}</span>
          <span className="text-xs text-slate-500 line-through">{oldPrice}</span>
        </div>
      </div>
    </div>
  );
};
