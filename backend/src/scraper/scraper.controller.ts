import { Controller, Get, Query, BadRequestException } from "@nestjs/common";
import { ScraperService } from "./scraper.service";
import { ProductDetails } from "./scraper.types";
import { AffiliateService } from "../affiliate/affiliate.service";

@Controller()
export class ScraperController {
  constructor(
    private readonly scraperService: ScraperService,
    private readonly affiliateService: AffiliateService,
  ) {}

  @Get("search")
  async search(@Query("q") q: string): Promise<ProductDetails> {
    if (!q) {
      throw new BadRequestException("Tham số tìm kiếm 'q' là bắt buộc.");
    }
    return this.scraperService.searchProducts(q);
  }

  @Get("affiliate/convert")
  async convert(@Query("url") url: string): Promise<{
    originalUrl: string;
    affiliateUrl: string;
  }> {
    if (!url) {
      throw new BadRequestException("Tham số đường dẫn 'url' là bắt buộc.");
    }
    const affiliateUrl = await this.affiliateService.convertToAffiliateAsync(url);
    return {
      originalUrl: url,
      affiliateUrl: affiliateUrl,
    };
  }
}
