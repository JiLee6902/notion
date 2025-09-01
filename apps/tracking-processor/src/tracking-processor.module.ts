import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { LoggerModule } from '@watch/logger';
import { KafkaModule } from '@watch/kafka-core';
import { RedisModule } from '@watch/redis';
import { DHLExpressModule } from '@watch/dhl-express';
import { AppDataSource } from '@watch/database';
import { TrackingProcessorController } from './tracking-processor.controller';
import { TrackingModule } from './modules/tracking/tracking.module';
import { WebhookModule } from './modules/webhook/webhook.module';

@Module({
  imports: [
    TypeOrmModule.forRoot(AppDataSource.options as any),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env.production', '.env'],
    }),
    ScheduleModule.forRoot(),
    LoggerModule,
    KafkaModule,
    RedisModule,
    DHLExpressModule.forRoot({
      baseUrl: process.env.DHL_BASE_URL || 'https://api.dhl.com/mydhlapi',
      username: process.env.DHL_ID,
      password: process.env.DHL_PASSWORD,
      apiKey: process.env.DHL_API_KEY,
      accountNumber: process.env.DHL_ACCOUNT_NUMBER,
      webhookSecret: process.env.DHL_WEBHOOK_SECRET,
      timeout: 30000,
    }),
    TrackingModule,
    WebhookModule,
  ],
  controllers: [TrackingProcessorController],
  providers: [],
})
export class TrackingProcessorModule {}
