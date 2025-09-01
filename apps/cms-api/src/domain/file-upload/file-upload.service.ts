import { HttpException, Injectable } from '@nestjs/common';
import { UploadS3Service } from '@watch/upload-s3';
import {
  S3UploadResult,
} from '@watch/upload-s3/interfaces/s3-upload-result.interface';
import { AppLoggerService } from '@watch/logger';
import { FileError, ErrorHandlerService, InternalServerErrorException } from '@watch/error';

/**
 * Service for handling file uploads in the CMS API
 */
@Injectable()
export class FileUploadService {

  /**
   * Constructor for FileUploadService
   * @param uploadS3Service - Service for interacting with S3
   * @param logger - Logger service for logging messages
   */
  constructor (
    private readonly uploadS3Service: UploadS3Service,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService) {
    this.logger.setContext(FileUploadService.name);
    this.errorHandlerService.setContext(FileUploadService.name);
    logger.log(`${FileUploadService.name} initialized`);
  }

  /**
   * Uploads a single file to S3
   * @param file - The file to upload
   * @param customPath - Optional custom path within the bucket
   * @returns Promise with upload result
   */
  async uploadFile (
    file: Express.Multer.File, customPath?: string): Promise<S3UploadResult> {
    try {
      this.logger.log(`Uploading file: ${file.originalname}`);
      return this.uploadS3Service.uploadFile(file, customPath);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        FileError.ERROR_WHILE_UPLOAD_FILE,
        error,
        { filename: file.originalname }
      );
    }
  }

  /**
   * Uploads multiple files to S3
   * @param files - Array of files to upload
   * @param customPath - Optional custom path within the bucket
   * @returns Promise with array of upload results
   */
  async uploadMultipleFiles (
    files: Express.Multer.File[],
    customPath?: string,
  ): Promise<S3UploadResult[]> {
    try {
      this.logger.log(`Uploading files`, { fileCount: files.length });
      return this.uploadS3Service.uploadMultipleFiles(files, customPath);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        FileError.ERROR_WHILE_MULTIPLE_FILES_UPLOAD,
        error,
        { fileCount: files.length }
      );
    }
  }

  /**
   * Deletes a file from S3
   * @param key - The key (path) of the file in S3
   * @returns Promise with deletion result
   */
  async deleteFile (key: string): Promise<{ deleted: boolean }> {
    try {
      this.logger.log(`Deleting file: ${key}`);
      return this.uploadS3Service.deleteFile(key);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        FileError.ERROR_WHILE_DELETE_FILE,
        error,
        { key }
      );
    }
  }
}
