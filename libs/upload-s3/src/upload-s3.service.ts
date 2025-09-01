import { Injectable, Logger } from '@nestjs/common';
import { S3 } from 'aws-sdk';
import { ConfigService } from '@nestjs/config';
import { MimeTypeMapping, S3UploadResult } from './interfaces';

/**
 * Service for handling file uploads to AWS S3 with CloudFront CDN integration
 */
@Injectable()
export class UploadS3Service {
  private readonly s3: S3;
  private readonly logger = new Logger(UploadS3Service.name);
  private readonly bucketName: string;
  private readonly cloudFrontDomain: string;
  private readonly mimeTypeMapping: MimeTypeMapping = {
    'image/jpeg': 'images',
    'image/png': 'images',
    'image/gif': 'images',
    'image/webp': 'images',
    'image/svg+xml': 'images',
    'video/mp4': 'videos',
    'video/webm': 'videos',
    'video/ogg': 'videos',
    'application/pdf': 'docs',
    'application/msword': 'docs',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docs',
    'application/vnd.ms-excel': 'docs',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'docs',
    'application/vnd.ms-powerpoint': 'docs',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'docs',
    'text/plain': 'docs',
    'application/json': 'docs',
    'application/xml': 'docs',
    'application/zip': 'archives',
    'application/x-rar-compressed': 'archives',
    'application/x-7z-compressed': 'archives',
  };

  /**
   * Constructor for UploadS3Service
   * @param configService - NestJS ConfigService for accessing environment variables
   */
  constructor (private readonly configService: ConfigService) {
    this.bucketName = this.configService.get<string>('AWS_S3_BUCKET_NAME') ||
      '';
    this.cloudFrontDomain = this.configService.get<string>(
      'AWS_CLOUDFRONT_DOMAIN') || '';

    this.s3 = new S3({
      region: this.configService.get<string>('AWS_REGION'),
      credentials: {
        accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID') || '',
        secretAccessKey: this.configService.get<string>(
          'AWS_SECRET_ACCESS_KEY') || '',
      },
    });

    this.logger.log('UploadS3Service initialized');
  }

  /**
   * Determines the appropriate folder based on file mimetype
   * @param mimetype - The mimetype of the file
   * @returns The folder name where the file should be stored
   */
  private getFolderByMimeType (mimetype: string): string {
    return this.mimeTypeMapping[mimetype] || 'others';
  }

  /**
   * Uploads a file to AWS S3
   * @param file - The file to upload (from Multer)
   * @param customPath - Optional custom path within the bucket
   * @returns Promise with upload result containing URLs and file info
   */
  async uploadFile (
    file: Express.Multer.File, customPath?: string): Promise<S3UploadResult> {
    try {
      if (!file) {
        throw new Error('File is required');
      }

      const folder = customPath || this.getFolderByMimeType(file.mimetype);
      const fileName = `${folder}/${Date.now()}-${file.originalname.replace(
        /\s+/g, '-')}`;

      const params = {
        Bucket: this.bucketName,
        Key: fileName,
        Body: file.buffer,
        ContentType: file.mimetype,
      };

      const uploadResult = await this.s3.upload(params).promise();

      const s3Url = uploadResult.Location;
      const cloudFrontUrl = this.cloudFrontDomain
        ? this.getCloudFrontUrl(fileName)
        : s3Url;

      this.logger.log(`File uploaded successfully: ${fileName}`);

      return {
        s3Url,
        cloudFrontUrl,
        key: fileName,
        mimetype: file.mimetype,
        size: file.size,
        originalName: file.originalname,
      };
    } catch (error) {
      this.logger.error(`Error uploading file: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Uploads multiple files to AWS S3
   * @param files - Array of files to upload (from Multer)
   * @param customPath - Optional custom path within the bucket
   * @returns Promise with array of upload results
   */
  async uploadMultipleFiles (
    files: Express.Multer.File[],
    customPath?: string,
  ): Promise<S3UploadResult[]> {
    try {
      if (!files || files.length === 0) {
        throw new Error('Files are required');
      }

      const uploadPromises = files.map(
        file => this.uploadFile(file, customPath));
      return await Promise.all(uploadPromises);
    } catch (error) {
      this.logger.error(`Error uploading multiple files: ${error.message}`,
        error.stack);
      throw error;
    }
  }

  /**
   * Deletes a file from AWS S3
   * @param key - The key (path) of the file in S3
   * @returns Promise with deletion result
   */
  async deleteFile (key: string): Promise<{ deleted: boolean }> {
    try {
      const params = {
        Bucket: this.bucketName,
        Key: key,
      };

      await this.s3.deleteObject(params).promise();
      this.logger.log(`File deleted successfully: ${key}`);

      return { deleted: true };
    } catch (error) {
      this.logger.error(`Error deleting file: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Lists all files in a specific folder in S3
   * @param folder - The folder to list files from
   * @returns Promise with array of file keys
   */
  async listFiles (folder: string): Promise<string[]> {
    try {
      const params = {
        Bucket: this.bucketName,
        Prefix: folder,
      };

      const listedObjects = await this.s3.listObjectsV2(params).promise();
      if (!listedObjects || !listedObjects.Contents ||
        listedObjects.Contents.length === 0) {
        this.logger.log(`No files found in folder: ${folder}`);
        return [];
      }
      return listedObjects.Contents.map(item => item.Key).
        filter((key): key is string => key !== undefined);
    } catch (error) {
      this.logger.error(`Error listing files: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Deletes multiple files from AWS S3
   * @param keys - Array of file keys to delete
   * @returns Promise with deletion result
   */
  async deleteMultipleFiles (keys: string[]): Promise<{ deleted: boolean }> {
    try {
      if (!keys || keys.length === 0) {
        return { deleted: false };
      }

      const params = {
        Bucket: this.bucketName,
        Delete: {
          Objects: keys.map(key => ({ Key: key })),
          Quiet: false,
        },
      };

      await this.s3.deleteObjects(params).promise();
      this.logger.log(
        `Multiple files deleted successfully: ${keys.length} files`);

      return { deleted: true };
    } catch (error) {
      this.logger.error(`Error deleting multiple files: ${error.message}`,
        error.stack);
      throw error;
    }
  }

  /**
   * Gets the CloudFront URL for a file
   * @param key - The key (path) of the file in S3
   * @returns The S3 URL (instead of CloudFront URL as per requirement)
   */
  getCloudFrontUrl (key: string): string {
    // Always return S3 URL instead of CloudFront URL as per requirement
    return `${this.cloudFrontDomain}/${key}`;
  }
}
