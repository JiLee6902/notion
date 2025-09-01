import {
  Body,
  Controller,
  Delete,
  HttpException,
  Param,
  Post,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth';
import { FileUploadService } from './file-upload.service';
import { S3UploadResult } from '@watch/upload-s3';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { AppLoggerService } from '@watch/logger';
import { FileError, InternalServerErrorException } from '@watch/error';

/**
 * Controller for handling file uploads in the CMS API
 */
@ApiTags('File Upload API')
@Controller('/api/private/v1/file-upload')
@UseGuards(JwtAuthGuard)
export class FileUploadController {
  /**
   * Constructor for FileUploadController
   * @param fileUploadService - Service for handling file uploads
   * @param logger - Logger service for logging messages
   */
  constructor(
    private readonly fileUploadService: FileUploadService,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(FileUploadController.name);
    logger.log(`${FileUploadController.name} initialized`);
  }

  /**
   * Uploads a single file to S3
   * @param file - The file to upload
   * @param customPath - Optional custom path within the bucket
   * @returns Promise with upload result
   */
  @Post('upload')
  @ApiOperation({ summary: 'Upload a single file to S3' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
        },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('customPath') customPath?: string,
  ): Promise<S3UploadResult> {
    try {
      if (!file) {
        this.logger.error('No file provided for upload');
        throw new Error('No file provided for upload');
      }
      this.logger.log(`Received request to upload file: ${file.originalname}`);
      return this.fileUploadService.uploadFile(file, customPath);
    } catch (error) {
      const isHttpException = error instanceof HttpException;
      const message = isHttpException
        ? error.getResponse()
        : FileError.ERROR_WHILE_UPLOAD_FILE;
      const exception = isHttpException
        ? error
        : new InternalServerErrorException(FileError.ERROR_WHILE_UPLOAD_FILE);

      this.logger.error(message, { filename: file.originalname }, error.stack);

      throw exception;
    }
  }

  /**
   * Uploads multiple files to S3
   * @param files - Array of files to upload
   * @param customPath - Optional custom path within the bucket
   * @returns Promise with array of upload results
   */
  @Post('upload-multiple')
  @ApiOperation({ summary: 'Upload multiple files to S3' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
        },
      },
    },
  })
  @UseInterceptors(FilesInterceptor('files'))
  async uploadMultipleFiles(
    @UploadedFiles() files: Express.Multer.File[],
    @Body('customPath') customPath?: string,
  ): Promise<S3UploadResult[]> {
    try {
      if (!files || files.length === 0) {
        this.logger.error('No files provided for upload');
        throw new Error('No files provided for upload');
      }
      this.logger.log(`Received request to upload files`, {
        fileCount: files.length,
      });
      return this.fileUploadService.uploadMultipleFiles(files, customPath);
    } catch (error) {
      const internalServerError = FileError.ERROR_WHILE_MULTIPLE_FILES_UPLOAD;
      const isHttpException = error instanceof HttpException;
      const message = isHttpException
        ? error.getResponse()
        : internalServerError;

      const exception = isHttpException
        ? error
        : new InternalServerErrorException(internalServerError);

      this.logger.error(message, { fileCount: files.length }, error.stack);

      throw exception;
    }
  }

  /**
   * Deletes a file from S3
   * @param key - The key (path) of the file in S3
   * @returns Promise with a deletion result
   */
  @Delete('delete/:key')
  @ApiOperation({ summary: `Remove a file from S3` })
  @ApiParam({ name: 'key', description: 'The key (path) of the file in S3' })
  async deleteFile(@Param('key') key: string): Promise<{ deleted: boolean }> {
    try {
      this.logger.log(`Received request to delete file: ${key}`);
      return this.fileUploadService.deleteFile(key);
    } catch (error) {
      const isHttpException = error instanceof HttpException;
      const message = isHttpException
        ? error.getResponse()
        : FileError.ERROR_WHILE_DELETE_FILE;
      const exception = isHttpException
        ? error
        : new InternalServerErrorException(FileError.ERROR_WHILE_DELETE_FILE);

      this.logger.error(message, { key }, error.stack);

      throw exception;
    }
  }
}
