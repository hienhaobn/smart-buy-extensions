import { Injectable } from "@nestjs/common";
import { ScraperStrategy } from "./scraper-strategy.interface";
import { ScrapedProductData } from "../scraper.types";
import { extractTitleFromLazadaUrl } from "../scraper.utils";

@Injectable()
export class LazadaStrategy implements ScraperStrategy {
  supports(url: string): boolean {
    return url.includes("lazada.vn");
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async scrape(url: string): Promise<ScrapedProductData | null> {
    const extracted = extractTitleFromLazadaUrl(url);
    if (!extracted.fullTitle) {
      return null;
    }

    return {
      title: extracted.fullTitle,
      price: 0,
      originalPrice: 0,
      discountRate: 0,
      image: "",
      rating: 0,
      description: `Sản phẩm được trích xuất tự động từ đường dẫn Lazada: "${extracted.fullTitle}".`,
    };
  }
}
