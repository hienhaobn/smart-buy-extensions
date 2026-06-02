import { Injectable, Logger } from "@nestjs/common";
import { ProductDetails, TikiProduct } from "./scraper.types";
import { ShopeeStrategy } from "./strategies/shopee.strategy";
import { TikiStrategy } from "./strategies/tiki.strategy";
import { LazadaStrategy } from "./strategies/lazada.strategy";
import { ScraperStrategy } from "./strategies/scraper-strategy.interface";
import { PriceAnalysisService } from "./price-analysis.service";
import { AffiliateService } from "../affiliate/affiliate.service";
import {
  extractTitleFromShopeeUrl,
  extractTitleFromTikiUrl,
  extractTitleFromLazadaUrl,
  extractTitleFromTikTokUrl,
  ExtractedKeywords,
} from "./scraper.utils";

interface SearchState {
  title: string;
  platform: string;
  currentPrice: number;
  originalPrice: number;
  discountRate: number;
  image: string;
  rating: number;
  description: string;
  dataSource: string;
  searchKeyword: string;
}

@Injectable()
export class ScraperService {
  private readonly logger = new Logger(ScraperService.name);
  private readonly strategies: ScraperStrategy[];

  constructor(
    private readonly shopeeStrategy: ShopeeStrategy,
    private readonly tikiStrategy: TikiStrategy,
    private readonly lazadaStrategy: LazadaStrategy,
    private readonly priceAnalysisService: PriceAnalysisService,
    private readonly affiliateService: AffiliateService,
  ) {
    this.strategies = [
      this.shopeeStrategy,
      this.tikiStrategy,
      this.lazadaStrategy,
    ];
  }

  /**
   * Main method to search products and aggregate cross-platform prices.
   */
  async searchProducts(query: string): Promise<ProductDetails> {
    const isUrl = query.startsWith("http://") || query.startsWith("https://");

    const state = await this.resolveBaseProduct(query, isUrl);

    console.log("Resolved Search State:", state);

    // === STEP 2: Cross-search Tiki to get comparison prices ===
    const tikiResults = await this.fetchTikiComparisons(state.searchKeyword);

    // === STEP 2.5: Cross-search Shopee, Lazada, TikTok Shop via AccessTrade API ===
    const affiliateResults = await this.affiliateService.searchAccessTrade(state.searchKeyword, 3);

    // === STEP 3: Fallback to best Tiki result if direct scrape had no price ===
    this.applyTikiFallback(state, tikiResults, isUrl, query);

    // === STEP 4: Calculations via PriceAnalysisService ===
    const deal = this.priceAnalysisService.calculateDealRating(
      state.currentPrice,
      state.originalPrice,
      state.discountRate,
      tikiResults,
    );

    const history = this.priceAnalysisService.generateEstimatedHistory(
      state.currentPrice,
      state.originalPrice,
    );

    console.log("Estimated Price History:", history);

    // Build standard comparisons from Tiki matches and main search item
    let comparisons = this.priceAnalysisService.buildRealComparisons(
      tikiResults,
      {
        title: state.title,
        price: state.currentPrice,
        platform: state.platform,
      },
    );

    // Merge in AccessTrade search results (Shopee, Lazada, TikTok Shop)
    comparisons = [...comparisons, ...affiliateResults];

    // Deduplicate comparisons by URL to ensure a clean result list
    const uniqueComparisonsMap = new Map();
    comparisons.forEach(c => {
      if (c.url) {
        uniqueComparisonsMap.set(c.url, c);
      }
    });
    comparisons = Array.from(uniqueComparisonsMap.values());

    // Sort all comparisons by price ascending so the cheapest offer is first
    comparisons.sort((a, b) => a.price - b.price);

    const productId = `product-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

    return {
      id: productId,
      title: state.title || query,
      currentPrice: state.currentPrice,
      originalPrice: state.originalPrice,
      discountRate: state.discountRate,
      originalPlatform: state.platform,
      dataSource: state.dataSource,
      image: state.image || "🛍️",
      rating: state.rating,
      description:
        state.description ||
        `Sản phẩm "${state.title}" được so sánh qua RẻChưa.`,
      dealRating: deal.rating,
      dealReason: deal.reason,
      history,
      comparisons,
    };
  }

  private async resolveBaseProduct(
    query: string,
    isUrl: boolean,
  ): Promise<SearchState> {
    const state: SearchState = {
      title: "",
      platform: "RẻChưa Search",
      currentPrice: 0,
      originalPrice: 0,
      discountRate: 0,
      image: "",
      rating: 0,
      description: "",
      dataSource: "Tiki Search API",
      searchKeyword: query,
    };

    if (!isUrl) {
      return state;
    }

    const activeStrategy = this.strategies.find((s) => s.supports(query));
    if (!activeStrategy) {
      if (query.includes("tiktok.com")) {
        state.platform = "TikTok Shop";
        state.title = "Sản phẩm TikTok Shop";
        state.dataSource = "TikTok Shop URL + AccessTrade";
        const extracted = extractTitleFromTikTokUrl(query);
        state.title = extracted.fullTitle;
        state.searchKeyword = extracted.searchKeyword;
        return state;
      }
      state.platform = "Khác";
      state.title = "Sản phẩm liên kết";
      state.dataSource = "Tiki cross-search";
      return state;
    }

    state.platform = this.getPlatformName(activeStrategy);
    const scrapedData = await activeStrategy.scrape(query);

    if (scrapedData) {
      state.title = scrapedData.title;
      state.currentPrice = scrapedData.price;
      state.originalPrice = scrapedData.originalPrice;
      state.discountRate = scrapedData.discountRate;
      state.image = scrapedData.image;
      state.rating = scrapedData.rating;
      state.description = scrapedData.description;
      state.dataSource = `${state.platform} Data (Real)`;
      state.searchKeyword = scrapedData.title;
    }

    if (state.currentPrice === 0) {
      state.dataSource = "URL slug + Tiki cross-search";
      const extracted = this.extractSlugKeywords(state.platform, query);
      state.title = state.title || extracted.fullTitle;
      state.searchKeyword = extracted.searchKeyword;
    }

    return state;
  }

  private getPlatformName(strategy: ScraperStrategy): string {
    if (strategy instanceof ShopeeStrategy) return "Shopee";
    if (strategy instanceof TikiStrategy) return "Tiki";
    if (strategy instanceof LazadaStrategy) return "Lazada";
    return "Khác";
  }

  private extractSlugKeywords(
    platform: string,
    url: string,
  ): ExtractedKeywords {
    if (platform === "Shopee") return extractTitleFromShopeeUrl(url);
    if (platform === "Lazada") return extractTitleFromLazadaUrl(url);
    if (platform === "Tiki") return extractTitleFromTikiUrl(url);
    return { fullTitle: "", searchKeyword: "" };
  }

  private async fetchTikiComparisons(
    searchKeyword: string,
  ): Promise<TikiProduct[]> {
    if (!searchKeyword) {
      return [];
    }

    let tikiResults = await this.tikiStrategy.searchTiki(searchKeyword, 5);

    if (tikiResults.length === 0) {
      const shorterKeyword = searchKeyword.split(/\s+/).slice(0, 3).join(" ");
      this.logger.log(
        `No results for "${searchKeyword}", retrying shorter: "${shorterKeyword}"`,
      );
      tikiResults = await this.tikiStrategy.searchTiki(shorterKeyword, 5);
    }

    return tikiResults;
  }

  private applyTikiFallback(
    state: SearchState,
    tikiResults: TikiProduct[],
    isUrl: boolean,
    query: string,
  ): void {
    if (state.currentPrice === 0 && tikiResults.length > 0) {
      this.applyBestMatch(state, tikiResults[0], isUrl);
    }

    if (state.currentPrice === 0) {
      state.title = state.title || query;
      state.dataSource = "Không có dữ liệu";
      state.description =
        "Không thể tìm thấy sản phẩm này trên các sàn TMĐT. Vui lòng thử lại với từ khóa khác.";
    }
  }

  private applyBestMatch(
    state: SearchState,
    bestMatch: TikiProduct,
    isUrl: boolean,
  ): void {
    state.title = state.title || bestMatch.name;
    state.currentPrice = bestMatch.price;
    state.originalPrice = bestMatch.original_price;
    state.discountRate = bestMatch.discount_rate;
    state.image = state.image || bestMatch.thumbnail_url;
    state.rating = state.rating || bestMatch.rating_average;
    state.description = state.description || bestMatch.short_description || "";

    if (!isUrl) {
      state.platform = "Tiki";
      state.dataSource = "Tiki Search API";
    }
  }
}
