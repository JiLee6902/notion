import { Injectable } from '@nestjs/common';
import { MulterModuleOptions } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { memoryStorage } from 'multer';

/**
 * Factory for creating Multer options for file uploads
 */
@Injectable()
export class MulterOptionsFactory implements MulterOptionsFactory {
  /**
   * Constructor for MulterOptionsFactory
   * @param configService - NestJS ConfigService for accessing environment variables
   */
  constructor(private readonly configService: ConfigService) {}

  /**
   * Creates Multer options for file uploads
   * @returns MulterModuleOptions
   */
  createMulterOptions(): MulterModuleOptions {
    return {
      storage: memoryStorage(),
      limits: {
        fileSize: this.configService.get<number>('MAX_FILE_SIZE') || 20 * 1024 * 1024, // Default 20MB
      },
      fileFilter: (req, file, callback) => {
        // Optional file filtering based on MIME type
        // Example: if you want to restrict to only images
        // if (!file.mimetype.match(/^image\//)) {
        //   return callback(new Error('Only image files are allowed!'), false);
        // }
        callback(null, true);
      },
    };
  }
}
