import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppDataSource, AuditModule } from '@watch/database';
import { ErrorModule } from '@watch/error/error.module';
import { LoggerModule } from '@watch/logger';
import { RedisModule } from '@watch/redis';
import {
  AccountModule,
  AdvertisementModule,
  ArticleCommentModule,
  ArticleModule,
  AuthModule,
  CategoryArticleModule,
  CustomerModule,
  FileUploadModule,
  FrameModule,
  GlossaryModule,
  HandbookModule,
  MailModule,
  MapsModule,
  OrderModule,
  PaymentModule,
  ProductModule,
  ProfileModule,
  QuestionModule,
  QuizPollModule,
  RepositoryModule,
  SearchModule,
  TagModule,
} from './domain';
import { ContributerModule } from './domain/author/author.module';

@Module({
  imports: [
    RedisModule,
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot(AppDataSource.options),
    LoggerModule,
    ErrorModule,
    AuditModule,
    AccountModule,
    AuthModule,
    ProfileModule,
    HandbookModule,
    GlossaryModule,
    RepositoryModule,
    QuestionModule,
    QuizPollModule,
    PaymentModule,
    ProductModule,
    FrameModule,
    MapsModule,
    CategoryArticleModule,
    ArticleModule,
    ArticleCommentModule,
    AdvertisementModule,
    SearchModule,
    ContributerModule,
    OrderModule,
    TagModule,
    FileUploadModule,
    MailModule,
    CustomerModule,
  ],
})
export class ClientApiModule {}
