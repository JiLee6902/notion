import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  AppDataSource,
  Customer,
  Glossary,
  GlossaryWodSetting,
} from '@watch/database';
import { ErrorModule } from '@watch/error';
import { LoggerModule } from '@watch/logger';
import { UploadS3Module } from '@watch/upload-s3';
import { BackgroundWorkerController } from './background-worker.controller';
import { CustomerRepository } from './domain/customer/repository';
import { CustomerService } from './domain/customer/service';
import {
  FileCleanerService,
  RandomWordOfDayService,
} from './domain/file/services';
import { GlossaryRepository } from './domain/glossary/repository';

/**
 * Module for background worker tasks including file cleaning and random word of day selection
 */
@Module({
  imports: [
    TypeOrmModule.forRoot(AppDataSource.options),
    TypeOrmModule.forFeature([Glossary, GlossaryWodSetting, Customer]), // Add your entities here if needed
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env.production'],
    }),
    ScheduleModule.forRoot(),
    UploadS3Module,
    LoggerModule,
    ErrorModule,
  ],
  controllers: [BackgroundWorkerController],
  providers: [
    FileCleanerService,
    RandomWordOfDayService,
    GlossaryRepository,
    CustomerRepository,
    CustomerService,
  ],
})
export class BackgroundWorkerModule {}
