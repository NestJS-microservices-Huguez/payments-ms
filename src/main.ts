import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { env } from './config';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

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

   app.connectMicroservice<MicroserviceOptions>({
      transport: Transport.NATS,
      options: {
         servers: env.NATS_SERVERS
      }
   }, {
      inheritAppConfig: true
   } );

   await app.startAllMicroservices();
   
   await app.listen(env.PORT);
   
   logger.log(`Payment microservices running on ${env.PORT}`)
}
bootstrap();
