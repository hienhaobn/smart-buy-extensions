import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ScraperModule } from "./scraper/scraper.module";
import { AffiliateModule } from "./affiliate/affiliate.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScraperModule,
    AffiliateModule,
  ],
})
export class AppModule {}
