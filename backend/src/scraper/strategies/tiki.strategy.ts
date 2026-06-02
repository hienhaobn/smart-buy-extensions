import { Injectable, Logger } from "@nestjs/common";
import { HttpService } from "@nestjs/axios";
import { firstValueFrom } from "rxjs";
import { ScraperStrategy } from "./scraper-strategy.interface";
import { ScrapedProductData, TikiProduct } from "../scraper.types";

interface TikiApiProductResponse {
  id: number;
  name: string;
  price: number;
  original_price?: number;
  list_price?: number;
  discount_rate?: number;
  thumbnail_url?: string;
  url_key?: string;
  url_path?: string;
  rating_average?: number;
  review_count?: number;
  short_description?: string;
  current_seller?: {
    name?: string;
  };
  seller_name?: string;
}

@Injectable()
export class TikiStrategy implements ScraperStrategy {
  private readonly logger = new Logger(TikiStrategy.name);

  constructor(private readonly httpService: HttpService) {}

  supports(url: string): boolean {
    return url.includes("tiki.vn");
  }

  async scrape(url: string): Promise<ScrapedProductData | null> {
    const tikiMatch = url.match(/-p(\d+)/) || url.match(/p(\d+)\.html/);
    if (!tikiMatch) {
      return null;
    }

    const productId = tikiMatch[1];
    const tikiProduct = await this.getTikiProductById(productId);
    if (!tikiProduct) {
      return null;
    }

    return {
      title: tikiProduct.name,
      price: tikiProduct.price,
      originalPrice: tikiProduct.original_price,
      discountRate: tikiProduct.discount_rate,
      image: tikiProduct.thumbnail_url,
      rating: tikiProduct.rating_average,
      description: tikiProduct.short_description || "",
    };
  }

  /**
   * Get exact Tiki product by ID.
   */
  async getTikiProductById(productId: string): Promise<TikiProduct | null> {
    try {
      this.logger.log(`Getting Tiki product by ID: ${productId}`);
      const response = await firstValueFrom(
        this.httpService.get(`https://tiki.vn/api/v2/products/${productId}`, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          },
          timeout: 5000,
        }),
      );

      if (!response.data) {
        return null;
      }
      return this.mapTikiResponseToProduct(response.data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      this.logger.warn(`Tiki product API failed: ${errorMessage}`);
      return null;
    }
  }

  /**
   * Search Tiki for products matching a keyword.
   */
  async searchTiki(keyword: string, limit = 5): Promise<TikiProduct[]> {
    try {
      this.logger.log(`Searching Tiki for: "${keyword}"`);
      const response = await firstValueFrom(
        this.httpService.get(`https://tiki.vn/api/v2/products`, {
          params: { q: keyword, limit },
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          },
          timeout: 5000,
        }),
      );

      const items: TikiApiProductResponse[] = response.data?.data || [];
      const products = items.map((p) => this.mapTikiResponseToProduct(p));

      this.logger.log(`Tiki returned ${products.length} results`);
      return products;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      this.logger.warn(`Tiki search failed: ${errorMessage}`);
      return [];
    }
  }

  private mapTikiResponseToProduct(p: TikiApiProductResponse): TikiProduct {
    return {
      id: p.id,
      name: p.name,
      price: p.price,
      original_price: this.getOriginalPrice(p),
      discount_rate: p.discount_rate ?? 0,
      thumbnail_url: p.thumbnail_url ?? "",
      url_key: p.url_key ?? "",
      url_path: p.url_path ?? "",
      rating_average: p.rating_average ?? 0,
      review_count: p.review_count ?? 0,
      short_description: p.short_description,
      seller_name: this.getSellerName(p),
    };
  }

  private getOriginalPrice(p: TikiApiProductResponse): number {
    return p.original_price ?? p.list_price ?? p.price;
  }

  private getSellerName(p: TikiApiProductResponse): string {
    return p.current_seller?.name ?? p.seller_name ?? "";
  }
}
