import { Module } from '@nestjs/common';
import { UploadS3Module } from '@watch/upload-s3';
import { FileUploadController } from './file-upload.controller';
import { FileUploadService } from './file-upload.service';

/**
 * Module for handling file uploads in the CMS API
 */
@Module({
  imports: [UploadS3Module],
  controllers: [FileUploadController],
  providers: [FileUploadService],
})
export class FileUploadModule {}
