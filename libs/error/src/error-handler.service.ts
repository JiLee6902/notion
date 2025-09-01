import { HttpException, Injectable } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { InternalServerErrorException } from './interface/exceptions';
import { BaseError } from '@watch/error/interface/base-error.interface';

/**
 * Service for handling errors consistently across the application
 */
@Injectable()
export class ErrorHandlerService {
  private readonly logger = new AppLoggerService(ErrorHandlerService.name);

  /**
   * Set the context for the logger
   * @param context - The context name
   */
  public setContext(context: string): void {
    this.logger.setContext(context);
  }

  /**
   * Handle errors consistently across the application
   * @param message - Error message to log
   * @param error - The error object (can be any type of error)
   * @param metadata - Additional metadata for logging (optional)
   * @returns Never - always throws an exception
   */
  public handleError(message: BaseError, error: Error | HttpException, metadata?: Record<string, any>): never {
    if (error instanceof HttpException) {
      this.logger.error(error.getResponse(), metadata, error.stack);
      throw error;
    } else {
      this.logger.error(message, metadata, error.stack);
      throw new InternalServerErrorException(message);
    }
  }
}
