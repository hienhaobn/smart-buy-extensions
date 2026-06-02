import { Injectable } from "@nestjs/common";
import { AffiliateService } from "../affiliate/affiliate.service";
import { PricePoint, PlatformComparison, TikiProduct } from "./scraper.types";

@Injectable()
export class PriceAnalysisService {
  constructor(private readonly affiliateService: AffiliateService) {}

  /**
   * Generate estimated price history based on current price.
   * Since we don't have a real price history API, we generate realistic estimates.
   */
  generateEstimatedHistory(
    currentPrice: number,
    originalPrice: number,
    days = 90,
  ): PricePoint[] {
    const history: PricePoint[] = [];
    const now = new Date();

    const hasDiscount = originalPrice > currentPrice;
    const highPrice = hasDiscount ? originalPrice : currentPrice * 1.05;
    const lowPrice = currentPrice;

    for (let i = days; i >= 0; i -= Math.floor(days / 10)) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dateStr = d.toLocaleDateString("vi-VN", {
        month: "numeric",
        day: "numeric",
      });

      let price: number;
      if (i === 0) {
        price = currentPrice;
      } else if (hasDiscount) {
        const progress = 1 - i / days;
        const basePrice = highPrice - (highPrice - lowPrice) * progress;
        const variation = basePrice * (Math.random() * 0.04 - 0.02); // ±2%
        price = basePrice + variation;
      } else {
        const variation = currentPrice * (Math.random() * 0.04 - 0.02);
        price = currentPrice + variation;
      }

      history.push({
        date: dateStr,
        price: Math.round(price),
      });
    }

    return history;
  }

  /**
   * Calculate deal rating based on real price data compared to Tiki matches.
   */
  calculateDealRating(
    currentPrice: number,
    originalPrice: number,
    discountRate: number,
    tikiComparisons: TikiProduct[],
  ): {
    rating: "best_deal" | "good_deal" | "normal" | "overpriced";
    reason: string;
  } {
    const tikiPrices = tikiComparisons.map((p) => p.price).filter((p) => p > 0);
    const avgTikiPrice =
      tikiPrices.length > 0
        ? tikiPrices.reduce((a, b) => a + b, 0) / tikiPrices.length
        : currentPrice;

    const priceVsAvg = ((currentPrice - avgTikiPrice) / avgTikiPrice) * 100;

    if (discountRate >= 30 || priceVsAvg <= -15) {
      return {
        rating: "best_deal",
        reason:
          `Giảm giá ${discountRate}% so với giá gốc ${new Intl.NumberFormat("vi-VN").format(originalPrice)}đ. ` +
          (priceVsAvg < 0
            ? `Rẻ hơn ${Math.abs(Math.round(priceVsAvg))}% so với giá trung bình các sản phẩm tương tự trên Tiki.`
            : "Đây là mức giá rất tốt!"),
      };
    } else if (discountRate >= 15 || priceVsAvg <= -5) {
      return {
        rating: "good_deal",
        reason: `Giảm ${discountRate}% so với giá gốc. Giá hiện tại ${
          priceVsAvg < 0
            ? `thấp hơn ${Math.abs(Math.round(priceVsAvg))}%`
            : "ngang bằng"
        } so với mặt bằng chung trên Tiki.`,
      };
    } else if (priceVsAvg > 10) {
      return {
        rating: "overpriced",
        reason: `Giá cao hơn ${Math.round(
          priceVsAvg,
        )}% so với mặt bằng chung. Bạn nên so sánh kỹ hoặc chờ đợt giảm giá.`,
      };
    } else {
      return {
        rating: "normal",
        reason: `Giá ổn định quanh mức ${new Intl.NumberFormat("vi-VN").format(
          currentPrice,
        )}đ. Không có biến động lớn so với các sản phẩm tương tự.`,
      };
    }
  }

  /**
   * Build comparisons from real Tiki search data and source platform.
   */
  buildRealComparisons(
    tikiProducts: TikiProduct[],
    sourceProduct: { title: string; price: number; platform: string },
  ): PlatformComparison[] {
    const comparisons: PlatformComparison[] = [];

    if (sourceProduct.platform !== "Tiki" && sourceProduct.price > 0) {
      const sourceUrl = `https://www.${sourceProduct.platform.toLowerCase()}.vn/`;
      comparisons.push({
        platform: sourceProduct.platform,
        productName: sourceProduct.title,
        price: sourceProduct.price,
        oldPrice: 0,
        url: this.affiliateService.convertToAffiliate(sourceUrl),
        image: "",
        inStock: true,
        shippingFee: 0,
        rating: 0,
        reviewCount: 0,
        isExactMatch: true,
      });
    }

    for (const product of tikiProducts.slice(0, 5)) {
      const tikiUrl = `https://tiki.vn/${product.url_path || product.url_key}`;
      comparisons.push({
        platform: "Tiki",
        productName: product.name,
        price: product.price,
        oldPrice: product.original_price,
        url: this.affiliateService.convertToAffiliate(tikiUrl),
        image: product.thumbnail_url,
        inStock: true,
        shippingFee: 0,
        rating: product.rating_average,
        reviewCount: product.review_count,
        isExactMatch: false,
      });
    }

    comparisons.sort((a, b) => a.price - b.price);
    return comparisons;
  }
}
