import { Module } from "@nestjs/common";
import { HttpModule } from "@nestjs/axios";
import { ScraperController } from "./scraper.controller";
import { ScraperService } from "./scraper.service";
import { AffiliateModule } from "../affiliate/affiliate.module";
import { PriceAnalysisService } from "./price-analysis.service";
import { ShopeeStrategy } from "./strategies/shopee.strategy";
import { TikiStrategy } from "./strategies/tiki.strategy";
import { LazadaStrategy } from "./strategies/lazada.strategy";

@Module({
  imports: [HttpModule, AffiliateModule],
  controllers: [ScraperController],
  providers: [
    ScraperService,
    PriceAnalysisService,
    ShopeeStrategy,
    TikiStrategy,
    LazadaStrategy,
  ],
})
export class ScraperModule {}
