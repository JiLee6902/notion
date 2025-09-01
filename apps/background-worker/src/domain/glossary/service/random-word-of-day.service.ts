import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import { GlossaryWodOption } from '@watch/common';
import { GlossaryRepository } from '../repository';
import {
  BadRequestException,
  ErrorHandlerService,
  GlossaryError,
} from '@watch/error';

/**
 * Service for randomly selecting a glossary as the word of the day
 */
@Injectable()
export class RandomWordOfDayService {
  /**
   * Constructor for RandomWordOfDayService
   * @param dataSource - TypeORM DataSource for database operations
   * @param glossaryRepository - Repository for glossary operations
   * @param logger - Logger service for logging messages
   * @param errorHandlerService - Service for handling errors
   */
  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly glossaryRepository: GlossaryRepository,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(RandomWordOfDayService.name);
    this.logger.setContext(RandomWordOfDayService.name);
    this.logger.log(`${RandomWordOfDayService.name} initialized`);
  }

  /**
   * Runs every day at midnight to select a random glossary as the word of the day
   * if the latest glossaryWodSetting has option set to RANDOM
   */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async randomWordOfDay() {
    this.logger.log('Starting to select random word of the day');

    try {
      // Get the latest glossary WOD setting
      const latestSetting =
        await this.glossaryRepository.getGlossaryWodOption();

      if (!latestSetting) {
        this.logger.log('No glossary WOD setting found');
        return;
      }

      // Check if the option is RANDOM
      if (latestSetting.option !== GlossaryWodOption.RANDOM) {
        this.logger.log(
          'Glossary WOD option is not RANDOM, skipping random selection',
        );
        return;
      }

      // Start a transaction
      const queryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();
      await queryRunner.startTransaction();

      try {
        // Disable all current words of the day
        await this.glossaryRepository.disableWordsOfTheDay(queryRunner);

        const glossaryId = latestSetting.glossary?.id;

        // Get a random glossary for the word of the day, excluding the current one if specified
        const randomGlossary = glossaryId
          ? await this.glossaryRepository.getRandomGlossaryForWodExceptId(
              glossaryId,
              queryRunner,
            )
          : await this.glossaryRepository.getRandomGlossaryForWod(queryRunner);

        if (randomGlossary == undefined || !randomGlossary) {
          throw new BadRequestException(GlossaryError.NO_GLOSSARY_FOR_WOD);
        }

        // Set the random glossary as the word of the day
        await this.glossaryRepository.setWordOfTheDay(
          randomGlossary.id,
          queryRunner,
        );

        // Commit the transaction
        await queryRunner.commitTransaction();
        this.logger.log('Successfully selected random word of the day', {
          glossaryId: randomGlossary.id,
        });
      } catch (error) {
        // Roll back the transaction in case of error
        await queryRunner.rollbackTransaction();
        throw error;
      } finally {
        // Release the query runner
        await queryRunner.release();
      }
    } catch (error) {
      this.logger.error(
        `Error selecting random word of the day: ${error.message}`,
        error.stack,
      );
    }
  }

  /**
   * Manually triggers the random word of the day selection process
   */
  async manualSelectRandomWordOfDay() {
    this.logger.log('Manually triggering random word of the day selection');
    await this.randomWordOfDay();
    return {
      success: true,
      message: 'Random word of the day selection completed',
    };
  }
}
