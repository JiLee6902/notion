import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Glossary, GlossaryWodSetting } from '@watch/database';
import { Not, QueryRunner, Repository, UpdateResult } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, GlossaryError } from '@watch/error';

@Injectable()
export class GlossaryRepository {
  constructor(
    @InjectRepository(Glossary)
    private readonly glossaryRepository: Repository<Glossary>,
    @InjectRepository(GlossaryWodSetting)
    private readonly glossaryWodSettingRepository: Repository<GlossaryWodSetting>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(GlossaryRepository.name);
    this.logger.setContext(GlossaryRepository.name);
    this.logger.log(`${GlossaryRepository.name} initialized`);
  }

  async disableWordsOfTheDay(queryRunner: QueryRunner | null = null) {
    try {
      this.logger.log('Disabling words of the day');
      let result: UpdateResult;
      if (queryRunner) {
        result = await queryRunner.manager.update(
          Glossary,
          { isWordOfTheDay: true },
          { isWordOfTheDay: false },
        );
      } else {
        result = await this.glossaryRepository.update(
          { isWordOfTheDay: true },
          { isWordOfTheDay: false },
        );
      }
    } catch (error) {
      this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_DISABLE_WORDS_OF_THE_DAY,
        error,
      );
    }
  }

  /**
   * Gets a random glossary entry for the word of the day.
   * @param queryRunner The query runner for transaction management.
   * @returns A random glossary entry or null if no active entries exist.
   */
  async getRandomGlossaryForWod(
    queryRunner: QueryRunner | null = null,
  ): Promise<Glossary | null> {
    try {
      this.logger.log('Getting random glossary for word of the day');

      const whereClause = {
        active: true,
      };

      if (queryRunner) {
        const count = await queryRunner.manager.count(Glossary, {
          where: whereClause,
        });

        if (count === 0) return null;

        const randomIndex = Math.floor(Math.random() * count);
        const [wordOfTheDay] = await queryRunner.manager.find(Glossary, {
          where: whereClause,
          skip: randomIndex,
          take: 1,
        });

        return wordOfTheDay || null;
      }

      const total = await this.glossaryRepository.count({ where: whereClause });

      if (total === 0) return null;

      const randomOffset = Math.floor(Math.random() * total);

      return await this.glossaryRepository
        .createQueryBuilder('glossary')
        .where('glossary.active = :active', { active: true })
        .andWhere('glossary.id != :currentWodId')
        .andWhere('glossary.deletedAt IS NULL')
        .offset(randomOffset)
        .limit(1)
        .getOne();
    } catch (error) {
      this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_GETTING_RANDOM_GLOSSARY_FOR_WOD,
        error,
      );
    }
  }

  /**
   * Gets a random glossary entry for the word of the day but not current wod.
   * @param queryRunner The query runner for transaction management.
   * @param currentWodId The ID of the current word of the day to exclude.
   * @returns A random glossary entry or null if no active entries exist.
   */
  async getRandomGlossaryForWodExceptId(
    currentWodId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<Glossary | null> {
    try {
      this.logger.log('Getting random glossary for word of the day', {
        currentWodId,
      });

      const whereClause = {
        id: Not(currentWodId),
        active: true,
      };

      if (queryRunner) {
        const count = await queryRunner.manager.count(Glossary, {
          where: whereClause,
        });

        if (count === 0) return null;

        const randomIndex = Math.floor(Math.random() * count);
        const [wordOfTheDay] = await queryRunner.manager.find(Glossary, {
          where: whereClause,
          skip: randomIndex,
          take: 1,
        });

        return wordOfTheDay || null;
      }

      const total = await this.glossaryRepository.count({ where: whereClause });

      if (total === 0) return null;

      const randomOffset = Math.floor(Math.random() * total);

      return await this.glossaryRepository
        .createQueryBuilder('glossary')
        .where('glossary.active = :active', { active: true })
        .andWhere('glossary.id != :currentWodId', { currentWodId })
        .andWhere('glossary.deletedAt IS NULL')
        .offset(randomOffset)
        .limit(1)
        .getOne();
    } catch (error) {
      this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_GETTING_RANDOM_GLOSSARY_FOR_WOD,
        error,
      );
    }
  }

  /**
   * Sets the word of the day by updating the isWordOfTheDay field.
   * @param id The ID of the glossary entry to set as word of the day.
   * @param queryRunner The query runner for transaction management.
   */
  async setWordOfTheDay(id: string, queryRunner: QueryRunner) {
    try {
      this.logger.log('Setting word of the day', { id });
      let result: UpdateResult;
      const softDeleteParam = {
        isWordOfTheDay: true,
      };
      if (queryRunner) {
        result = await queryRunner.manager.update(
          Glossary,
          id,
          softDeleteParam,
        );
      } else {
        result = await this.glossaryRepository.update(id, softDeleteParam);
      }
    } catch (error) {
      this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_SET_WORD_OF_THE_DAY,
        error,
        { id },
      );
    }
  }

  /**
   * Get the glossary word of the day option.
   */
  async getGlossaryWodOption() {
    try {
      this.logger.log('Getting latest glossary word of the day option');

      return await this.glossaryWodSettingRepository.findOne({
        where: { active: true },
        order: {
          createdAt: 'DESC',
        },
      });
    } catch (error) {
      this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_GETTING_GLOSSARY_WOD_OPTION,
        error,
      );
    }
  }
}
