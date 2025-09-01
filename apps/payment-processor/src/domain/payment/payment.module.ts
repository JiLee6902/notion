import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { KafkaModule } from '@watch/kafka-core';
import { LoggerModule } from '@watch/logger';
import { RedisModule } from '@watch/redis';
import {
  Customer,
  CustomerProfile,
  Order,
  PortOneCallback,
  Product,
  Profile,
} from '@watch/database/entities';
import { PaymentListener } from './listener';
import { PaymentProcessorService } from './service';
import {
  CustomerRepository,
  OrderRepository,
  ProductRepository,
  ProfileRepository,
} from './repository';
import { PortOneModule } from '@watch/portone';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Order,
      Customer,
      Profile,
      CustomerProfile,
      PortOneCallback,
      Product,
    ]),
    KafkaModule,
    LoggerModule,
    RedisModule,
    PortOneModule,
  ],
  providers: [
    PaymentListener,
    PaymentProcessorService,
    OrderRepository,
    CustomerRepository,
    ProfileRepository,
    ProductRepository,
  ],
  exports: [PaymentListener, PaymentProcessorService],
})
export class PaymentModule {}
