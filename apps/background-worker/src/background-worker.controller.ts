import { Controller, Post } from '@nestjs/common';
import {
  FileCleanerService,
  RandomWordOfDayService,
} from './domain/file/services';
import { AppLoggerService } from '@watch/logger';

/**
 * Controller for background worker tasks
 */
@Controller()
export class BackgroundWorkerController {
  constructor(
    private readonly fileCleanerService: FileCleanerService,
    private readonly randomWordOfDayService: RandomWordOfDayService,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(BackgroundWorkerController.name);
    this.logger.log(`${BackgroundWorkerController.name} initialized`);
  }

  /**
   * Endpoint for manually triggering the file cleaning process
   * @returns Result of the file cleaning process
   */
  @Post('clean-files')
  async cleanFiles() {
    try {
      this.logger.log('Manually triggering file cleaning process');
      return this.fileCleanerService.manualCleanUnusedFiles();
    } catch (error) {
      this.logger.error(`Error cleaning files: ${error.message}`, error.stack);
    }
  }

  /**
   * Endpoint for manually triggering the random word of the day selection
   * @returns Result of the random word of the day selection
   */
  @Post('random-word-of-day')
  async randomWordOfDay() {
    try {
      this.logger.log('Manually triggering random word of the day selection');
      return this.randomWordOfDayService.manualSelectRandomWordOfDay();
    } catch (error) {
      this.logger.error(
        `Error selecting random word of the day: ${error.message}`,
        error.stack,
      );
    }
  }
}
