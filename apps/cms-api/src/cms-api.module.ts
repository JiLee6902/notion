import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppDataSource, AuditModule } from '@watch/database';
import { ErrorModule } from '@watch/error/error.module';
import { KafkaModule } from '@watch/kafka-core';
import { LoggerModule } from '@watch/logger';
import { RedisModule } from '@watch/redis';
import {
  AdminModule,
  AdvertisementModule,
  ArticleModule,
  AuthModule,
  AuthorArticleModule,
  CategoryArticleModule,
  CustomerModule,
  FileUploadModule,
  FrameModule,
  GlossaryModule,
  HandbookModule,
  NotificationModule,
  ProductModule,
  ProfileModule,
  QuestionModule,
  // RandomModule,
  RepositoryModule,
  TagModule,
} from './domain';
import { OrderModule } from './domain/order';

/**
 * Main module for the CMS API
 */
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot(AppDataSource.options),
    LoggerModule,
    ErrorModule,
    AuditModule,
    RedisModule,
    HandbookModule,
    AuthModule,
    ProfileModule,
    FileUploadModule,
    ArticleModule,
    AuthorArticleModule,
    CategoryArticleModule,
    AdvertisementModule,
    QuestionModule,
    CustomerModule,
    GlossaryModule,
    // RandomModule,
    RepositoryModule,
    ProductModule,
    AdminModule,
    FrameModule,
    TagModule,
    NotificationModule,
    OrderModule,
    KafkaModule,
  ],
})
export class CmsApiModule {}
