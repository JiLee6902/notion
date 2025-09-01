import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppDataSource } from '@watch/database';
import { LoggerModule } from '@watch/logger';
import { KafkaModule } from '@watch/kafka-core';
import { RedisModule } from '@watch/redis';
import { PaymentProcessorController } from './payment-processor.controller';
import { PaymentModule } from './domain';
import { ErrorModule } from '@watch/error';

/**
 * Root module for the Payment Processor application
 * This app consumes payment events from Kafka and processes them
 */
@Module({
  imports: [
    TypeOrmModule.forRoot(AppDataSource.options),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env.production'],
    }),
    LoggerModule,
    KafkaModule,
    RedisModule,
    PaymentModule,
    ErrorModule,
  ],
  controllers: [PaymentProcessorController],
  providers: [],
})
export class PaymentProcessorModule {}
