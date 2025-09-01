import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  CartPaymentController,
  ProfilePaymentController,
  WebhookPaymentController,
} from './controller';
import {
  CartPaymentService,
  ProfilePaymentService,
  WebhookService,
} from './service';
import { PortOneModule } from '@watch/portone';
import { KafkaModule } from '@watch/kafka-core';
import { LoggerModule } from '@watch/logger';
import { RedisModule } from '@watch/redis';
import { DHLExpressModule } from '@watch/dhl-express';
import {
  Customer,
  CustomerProfile,
  Frame,
  Order,
  OrderDetail,
  OrderDetailTranslation,
  OrderTranslation,
  PortOneCallback,
  PortOnePaymentInfo,
  Product,
  Profile,
} from '@watch/database/entities';
import {
  CustomerProfileRepository,
  CustomerRepository,
  FrameRepository,
  OrderRepository,
  PortOneCallbackRepository,
  PortOnePaymentInfoRepository,
  ProductRepository,
  ProfileRepository,
} from './repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Profile,
      Customer,
      Order,
      OrderTranslation,
      OrderDetail,
      OrderDetailTranslation,
      CustomerProfile,
      PortOneCallback,
      PortOnePaymentInfo,
      Product,
      Frame,
    ]),
    PortOneModule,
    KafkaModule,
    LoggerModule,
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
  ],
  controllers: [
    ProfilePaymentController,
    WebhookPaymentController,
    CartPaymentController,
  ],
  providers: [
    // Main services
    WebhookService,
    ProfilePaymentService,
    CartPaymentService,

    // Repositories
    ProfileRepository,
    CustomerRepository,
    CustomerProfileRepository,
    PortOneCallbackRepository,
    PortOnePaymentInfoRepository,
    ProductRepository,
    OrderRepository,
    FrameRepository,
  ],
})
export class PaymentModule {}
