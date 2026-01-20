import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { env } from './config';

async function bootstrap() {
   const logger = new Logger("Payments");
   
   const app = await NestFactory.create(
      AppModule, {
      rawBody: true
   });

   app.setGlobalPrefix("api")

   app.useGlobalPipes(
      new ValidationPipe({
         whitelist: true,
         forbidNonWhitelisted: true,
      })
   )

   await app.listen(env.PORT);
   logger.log(`Payment microservices running on ${env.PORT}`)
}
bootstrap();
