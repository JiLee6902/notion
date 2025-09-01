import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { UploadS3Service } from '@watch/upload-s3';
import { ConfigService } from '@nestjs/config';
import { AppLoggerService } from '@watch/logger';

/**
 * Service for cleaning unused files from S3
 */
@Injectable()
export class FileCleanerService {
  private readonly foldersToClean = [
    'images',
    'videos',
    'docs',
    'archives',
    'others',
  ];

  /**
   * Constructor for FileCleanerService
   * @param uploadS3Service - Service for interacting with S3
   * @param dataSource - TypeORM DataSource for database operations
   * @param configService - NestJS ConfigService for accessing environment variables
   * @param logger - Logger service for logging messages
   */
  constructor(
    private readonly uploadS3Service: UploadS3Service,
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly configService: ConfigService,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(FileCleanerService.name);
    this.logger.log(`${FileCleanerService.name} initialized`);
  }

  /**
   * Runs every day at midnight to clean unused files
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async cleanUnusedFiles() {
    this.logger.log('Starting to clean unused files');

    try {
      // Process each folder
      for (const folder of this.foldersToClean) {
        await this.cleanFolderFiles(folder);
      }

      this.logger.log('Finished cleaning unused files');
    } catch (error) {
      this.logger.error(
        `Error cleaning unused files: ${error.message}`,
        error.stack,
      );
    }
  }

  /**
   * Cleans unused files from a specific folder
   * @param folder - The folder to clean
   */
  private async cleanFolderFiles(folder: string) {
    this.logger.log(`Cleaning folder`, { folder });
    try {
      // Get all files in the folder from S3
      const s3Files = await this.uploadS3Service.listFiles(folder);

      if (s3Files === undefined || s3Files === null || s3Files?.length === 0) {
        this.logger.log(`No files found in folder`, { folder });
        return;
      }

      this.logger.log(`Found ${s3Files.length} files in folder: ${folder}`, {
        files: s3Files.length,
        folder: folder,
      });

      // Get all URLs from the database
      const dbUrls = await this.getUrlsFromDatabase();

      if (dbUrls.length === 0) {
        this.logger.log('No URLs found in database');
        return;
      }

      this.logger.log(`Found ${dbUrls.length} URLs in database`);

      // Find files that are not in the database
      const filesToDelete = this.findFilesToDelete(s3Files, dbUrls);

      if (filesToDelete.length === 0) {
        this.logger.log('No unused files found');
        return;
      }

      this.logger.log(`Found ${filesToDelete.length} unused files to delete`);

      // Delete unused files
      await this.uploadS3Service.deleteMultipleFiles(filesToDelete);

      this.logger.log(`Deleted ${filesToDelete.length} unused files`);
    } catch (error) {
      this.logger.error(
        `Error cleaning folder ${folder}: ${error.message}`,
        error.stack,
      );
    }
  }

  /**
   * Gets all URLs from the database
   * @returns Array of URLs
   */
  private async getUrlsFromDatabase(): Promise<string[]> {
    try {
      const result = await this.dataSource.query(
        'SELECT url FROM file_urls_matview',
      );

      // Extract the CloudFront domain or S3 bucket from URLs
      const cloudFrontDomain = this.configService.get<string>(
        'AWS_CLOUDFRONT_DOMAIN',
      );
      const bucketName = this.configService.get<string>('AWS_S3_BUCKET_NAME');

      // Process URLs to extract the file keys
      return result
        .map((row) => {
          const url = row.url;

          if (cloudFrontDomain && url.includes(cloudFrontDomain)) {
            // Extract key from CloudFront URL
            return url.split(`${cloudFrontDomain}/`)[1];
          } else if (bucketName && url.includes(bucketName)) {
            // Extract key from S3 URL
            return url.split(`https://${bucketName}.s3.amazonaws.com/`)[1];
          }

          return null;
        })
        .filter(Boolean);
    } catch (error) {
      this.logger.error(
        `Error getting URLs from database: ${error.message}`,
        error.stack,
      );
      return [];
    }
  }

  /**
   * Finds files that are not in the database
   * @param s3Files - Array of file keys from S3
   * @param dbUrls - Array of URLs from the database
   * @returns Array of file keys to delete
   */
  private findFilesToDelete(s3Files: string[], dbUrls: string[]): string[] {
    return s3Files.filter((file) => !dbUrls.includes(file));
  }

  /**
   * Manually triggers the file cleaning process
   */
  async manualCleanUnusedFiles() {
    this.logger.log('Manually triggering file cleaning process');
    await this.cleanUnusedFiles();
    return { success: true, message: 'File cleaning process completed' };
  }
}
