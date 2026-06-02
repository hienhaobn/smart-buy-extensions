import { Controller, Get, Query, BadRequestException, Logger } from "@nestjs/common";
import { AffiliateService } from "./affiliate.service";

@Controller("api/affiliate")
export class AffiliateController {
  private readonly logger = new Logger(AffiliateController.name);

  constructor(private readonly affiliateService: AffiliateService) {}

  @Get("convert")
  async convertUrl(@Query("url") url: string): Promise<{ affiliateUrl: string }> {
    if (!url) {
      this.logger.warn("Failed conversion request: Missing query parameter 'url'");
      throw new BadRequestException("Query parameter 'url' is required.");
    }
    
    try {
      const affiliateUrl = await this.affiliateService.convertToAffiliateAsync(url);
      return { affiliateUrl };
    } catch (e) {
      this.logger.error(`Error during link conversion: ${e.message}`);
      throw new BadRequestException(`Could not convert URL: ${e.message}`);
    }
  }
}
