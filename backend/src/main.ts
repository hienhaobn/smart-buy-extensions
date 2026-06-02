import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // Enable global CORS to handle extensions and decoupled frontends
  app.enableCors({
    origin: "*", // Allows chrome extension head calls
    methods: "GET,POST,PUT,DELETE,OPTIONS",
    allowedHeaders: "Content-Type, Authorization, X-Requested-With",
  });

  // Set standard API prefix
  app.setGlobalPrefix("api");

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`[RẻChưa Backend] NestJS API is listening on port ${port}`);
}
bootstrap();
