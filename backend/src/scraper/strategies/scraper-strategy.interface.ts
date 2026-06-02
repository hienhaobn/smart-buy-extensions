import { ScrapedProductData } from "../scraper.types";

export interface ScraperStrategy {
  /**
   * Determine if the strategy supports scraping the given URL.
   */
  supports(url: string): boolean;

  /**
   * Scrape product details from the given URL.
   * Returns null if scraping fails or the platform is blocked.
   */
  scrape(url: string): Promise<ScrapedProductData | null>;
}
