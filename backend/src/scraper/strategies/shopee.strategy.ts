import { Injectable, Logger } from "@nestjs/common";
import { HttpService } from "@nestjs/axios";
import { firstValueFrom } from "rxjs";
import { ScraperStrategy } from "./scraper-strategy.interface";
import { ScrapedProductData } from "../scraper.types";

interface ShopeeItemResponse {
  name?: string;
  price?: number;
  price_min?: number;
  price_before_discount?: number;
  price_max_before_discount?: number;
  images?: string[];
  item_rating?: {
    rating_star?: number;
  };
  description?: string;
}

@Injectable()
export class ShopeeStrategy implements ScraperStrategy {
  private readonly logger = new Logger(ShopeeStrategy.name);

  constructor(private readonly httpService: HttpService) {}

  supports(url: string): boolean {
    return url.includes("shopee.vn");
  }

  async scrape(url: string): Promise<ScrapedProductData | null> {
    const ids = this.extractShopAndItemIds(url);
    // eslint-disable-next-line no-console
    console.log("[ShopeeStrategy] Extracted IDs:", ids);
    if (!ids) {
      return null;
    }

    try {
      const itemData = await this.fetchShopeeItemData(ids.shopId, ids.itemId);
      if (!itemData) {
        // eslint-disable-next-line no-console
        console.warn(
          "[ShopeeStrategy] No item data retrieved (API probably returned 403 or empty).",
        );
        return null;
      }
      return this.mapShopeeItemToProduct(itemData);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      this.logger.warn(`Shopee API failed: ${errorMessage}`);
      return null;
    }
  }

  private extractShopAndItemIds(
    url: string,
  ): { shopId: string; itemId: string } | null {
    const shopeeMatch = url.match(/i\.(\d+)\.(\d+)/);
    if (!shopeeMatch) {
      return null;
    }
    return { shopId: shopeeMatch[1], itemId: shopeeMatch[2] };
  }

  private async fetchShopeeItemData(
    shopId: string,
    itemId: string,
  ): Promise<ShopeeItemResponse | null> {
    // URL changed based on StackOverflow suggestion (pdp/get_pc with item_id and shop_id)
    // const shopeeApiUrl = `https://shopee.vn/api/v4/pdp/get_pc?item_id=${itemId}&shop_id=${shopId}`;
    const shopeeApiUrl = `https://shopee.vn/api/v4/item/get?itemid=${itemId}&shop_id=${shopId}`;
    
    // eslint-disable-next-line no-console
    console.log(`[ShopeeStrategy] Target: ${shopeeApiUrl}`);
    
    try {
      const response = await firstValueFrom(
        this.httpService.get(shopeeApiUrl, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "application/json",
            "Referer": "https://shopee.vn/",
            "x-api-source": "pc",
            "af-ac-enc-dat": "null",
          },
          timeout: 5000,
        }),
      );

      // eslint-disable-next-line no-console
      console.log(`[ShopeeStrategy] HTTP Status: ${response.status}`);
      // eslint-disable-next-line no-console
      console.log(
        `[ShopeeStrategy] Raw Keys:`,
        Object.keys(response.data || {}),
      );

      // Handle both old item/get and new pdp/get_pc response structures
      const responseData = response.data?.data || response.data?.item;
      const itemData = responseData?.item || responseData || null;
      
      // Check for anti-bot error 90309999
      if (response.data?.error === 90309999) {
        this.logger.warn("Shopee returned error 90309999 (Anti-bot block). Cookies/Auth required.");
        return null;
      }

      return itemData;
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      // eslint-disable-next-line no-console
      console.error(`[ShopeeStrategy] Request failed: ${msg}`);
      throw error;
    }
  }

  private mapShopeeItemToProduct(
    itemData: ShopeeItemResponse,
  ): ScrapedProductData {
    const prices = this.calculatePrices(itemData);
    // eslint-disable-next-line no-console
    console.log("[ShopeeStrategy] Prices Calculated:", prices);

    const image =
      itemData.images && itemData.images.length > 0
        ? `https://down-vn.img.susercontent.com/file/${itemData.images[0]}`
        : "";

    const product = {
      title: itemData.name || "",
      price: prices.salePrice,
      originalPrice: prices.originalPrice,
      discountRate: prices.discountRate,
      image,
      rating: itemData.item_rating?.rating_star || 0,
      description: itemData.description || "",
    };

    // eslint-disable-next-line no-console
    console.log("[ShopeeStrategy] Mapped Product Result:", {
      title: product.title,
      price: product.price,
      originalPrice: product.originalPrice,
      image: product.image ? "URL Present" : "None",
    });

    return product;
  }

  private calculatePrices(itemData: ShopeeItemResponse): {
    salePrice: number;
    originalPrice: number;
    discountRate: number;
  } {
    const priceMin = itemData.price_min || 0;
    const priceBeforeDiscount =
      itemData.price_before_discount || itemData.price_max_before_discount || 0;
    const rawPrice = itemData.price || 0;

    const salePrice = priceMin > 0 ? priceMin / 100000 : rawPrice / 100000;
    const originalPrice =
      priceBeforeDiscount > 0 ? priceBeforeDiscount / 100000 : salePrice;
    const discountRate =
      originalPrice > salePrice
        ? Math.round(((originalPrice - salePrice) / originalPrice) * 100)
        : 0;

    return { salePrice, originalPrice, discountRate };
  }
}
