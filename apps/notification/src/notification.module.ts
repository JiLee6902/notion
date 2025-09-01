import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppDataSource } from '@watch/database';
import { ErrorModule } from '@watch/error';
import { KafkaModule } from '@watch/kafka-core';
import { MailModule } from './domain';
@Global()
@Module({
  imports: [
    ErrorModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '.env.local'],
    }),
    TypeOrmModule.forRoot(AppDataSource.options),
    KafkaModule,
    MailModule,
  ],
})
export class NotificationModule {}
