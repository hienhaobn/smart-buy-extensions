"use client";

import React from 'react';
import { HeroSection } from '@/components/home/HeroSection';
import { FeatureGrid } from '@/components/home/FeatureGrid';
import { TrendingDeals } from '@/components/home/TrendingDeals';
import { ExtensionPromo } from '@/components/home/ExtensionPromo';

export default function Home(): React.JSX.Element {
  return (
    <div className="w-full flex flex-col items-center gap-16 md:gap-24 animate-fade-in">
      {/* Hero Search Section */}
      <HeroSection />

      {/* Feature Highlight Cards */}
      <FeatureGrid />

      {/* Real-time Hot Deals */}
      <TrendingDeals />

      {/* Extension Promotion Download */}
      <ExtensionPromo />
    </div>
  );
}
