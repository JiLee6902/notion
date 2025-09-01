import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { UploadS3Service } from './upload-s3.service';
import { MulterOptionsFactory } from './multer';

/**
 * Module for handling file uploads to AWS S3 with CloudFront CDN integration
 */
@Module({
  imports: [
    ConfigModule,
    MulterModule.registerAsync({
      imports: [ConfigModule],
      useClass: MulterOptionsFactory,
    }),
  ],
  providers: [UploadS3Service, MulterOptionsFactory],
  exports: [UploadS3Service, MulterModule],
})
export class UploadS3Module {}
