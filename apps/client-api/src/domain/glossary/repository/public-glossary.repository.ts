import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CustomerGlossary, Glossary } from '@watch/database';
import { IsNull, QueryRunner, Repository } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, GlossaryError } from '@watch/error';
import { Page } from '@watch/common';
import { FilterGlossaryRequest, GlossaryDto } from '../dto';
import { id } from 'date-fns/locale';

@Injectable()
export class PublicGlossaryRepository {
  constructor(
    @InjectRepository(Glossary)
    private readonly glossaryRepository: Repository<Glossary>,
    @InjectRepository(CustomerGlossary)
    private readonly customerGlossaryRepository: Repository<CustomerGlossary>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(PublicGlossaryRepository.name);
    this.logger.setContext(PublicGlossaryRepository.name);
    this.logger.log(`${PublicGlossaryRepository.name} initialized`);
  }

  /**
   * Find a glossary by its ID
   * @param id The ID of the glossary to find
   * @param customerId Optional customer ID to check if the glossary is bookmarked
   * @returns The found glossary or null if not found
   */
  async findGlossaryDtoById(
    id: string,
    customerId?: string,
  ): Promise<GlossaryDto | null> {
    try {
      this.logger.log('Finding glossary by id', { id, customerId });

      const qb = this.glossaryRepository
        .createQueryBuilder('glossary')
        .leftJoinAndSelect(
          'glossary.translations',
          'translation',
          'translation.deleted_at IS NULL',
        )
        .where('glossary.id = :id', { id })
        .andWhere('glossary.active = true')
        .andWhere('glossary.deleted_at IS NULL');

      // If customerId is provided, check if the glossary is bookmarked by the customer
      if (customerId) {
        qb.leftJoin(
          'glossary.customerGlossary',
          'customerGlossary',
          'customerGlossary.customer_id = :customerId AND customerGlossary.deleted_at IS NULL',
          { customerId },
        );

        qb.addSelect(
          `
        CASE WHEN customerGlossary.id IS NOT NULL THEN TRUE ELSE FALSE END
      `,
          'isBookmarked',
        );
      }

      const result = await qb.getRawAndEntities();

      if (!result?.entities?.[0]) return null;

      const entity = result.entities[0];
      const isBookmarked =
        result.raw?.[0]?.isBookmarked === true ||
        result.raw?.[0]?.isBookmarked === 'true';

      return GlossaryDto.fromEntity(entity, isBookmarked);
    } catch (error) {
      this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_FIND_GLOSSARY_BY_ID,
        error,
        { id, customerId },
      );
      return null;
    }
  }

  async filter(query: FilterGlossaryRequest): Promise<Page> {
    try {
      this.logger.log('Filtering glossaries', { query });
      const queryBuilder =
        this.glossaryRepository.createQueryBuilder('glossary');

      // Left join with translations to ensure they are loaded
      queryBuilder.leftJoinAndSelect('glossary.translations', 'translations');
      queryBuilder.where(
        'glossary.active = true AND glossary.deleted_at IS NULL',
      );

      // If customerId is provided, check if the glossary is bookmarked by the customer
      if (query.currentUserId) {
        queryBuilder
          .leftJoin(
            'glossary.customerGlossary',
            'customerGlossary',
            'customerGlossary.customer_id = :customerId AND customerGlossary.deleted_at IS NULL',
            { customerId: query.currentUserId },
          )
          .addSelect(
            `
          CASE
            WHEN customerGlossary.id IS NOT NULL THEN TRUE
            ELSE FALSE
          END`,
            'isBookmarked',
          );
      }

      if (query.keyword && query.filterType !== 'prefix') {
        const searchPattern = query.keyword
          .split(/\s+/)
          .map((term) => `${term}:*`)
          .join(' & ');

        const likePattern = `%${query.keyword}%`;

        // Combined search in translations with language priority
        if (query.language) {
          queryBuilder.andWhere(
            `
          EXISTS (
            SELECT 1 FROM glossary_translation gt 
            WHERE gt.glossary_id = glossary.id 
            AND gt.language = :language 
            AND gt.deleted_at IS NULL
            AND (
              gt.search_vector @@ to_tsquery('simple', :searchPattern)
              OR 
              gt.title ILIKE :likePattern
            )
          )
        `,
            { language: query.language, searchPattern, likePattern },
          );
        } else {
          queryBuilder.andWhere(
            `
          EXISTS (
            SELECT 1 FROM glossary_translation gt 
            WHERE gt.glossary_id = glossary.id 
            AND gt.deleted_at IS NULL
            AND (
              gt.search_vector @@ to_tsquery('simple', :searchPattern)
              OR 
              gt.title ILIKE :likePattern
            )
          )
        `,
            { searchPattern, likePattern },
          );
        }
      }

      if (query.keyword && query.filterType == 'prefix') {
        const likePattern = `${query.keyword}%`;

        // Combined search in translations with language priority
        if (query.language) {
          queryBuilder.andWhere(
            `
          EXISTS (
            SELECT 1 FROM glossary_translation gt 
            WHERE gt.glossary_id = glossary.id 
            AND gt.language = :language 
            AND gt.deleted_at IS NULL
            AND (
              gt.title ILIKE :likePattern
            )
          )
        `,
            { language: query.language, likePattern },
          );
        } else {
          queryBuilder.andWhere(
            `
          EXISTS (
            SELECT 1 FROM glossary_translation gt 
            WHERE gt.glossary_id = glossary.id 
            AND gt.deleted_at IS NULL
            AND (
              gt.title ILIKE :likePattern
            )
          )
        `,
            { likePattern },
          );
        }
      }

      queryBuilder
        .orderBy(`glossary.${query.sort_by}`, query.sort_direction)
        .skip((query.page - 1) * query.limit)
        .take(query.limit);

      const { entities, raw } = await queryBuilder.getRawAndEntities();

      const total = await queryBuilder.getCount();

      const contents = entities.map((entity) => {
        const index = raw.findIndex((item) => item.glossary_id === entity.id);
        const content = raw[index];
        const isBookmarked =
          content?.isBookmarked === true || content?.isBookmarked === 'true';

        return GlossaryDto.fromEntity(entity, isBookmarked);
      });

      return Page.map(contents, total, query);
    } catch (error) {
      this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_FILTER_GLOSSARYS,
        error,
        { query },
      );
    }
  }

  async existsGlossaryById(
    glossaryId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<boolean> {
    try {
      this.logger.log('Checking if glossary exists by ID', { glossaryId });

      if (queryRunner) {
        this.logger.log('Using provided query runner for the check');
        const count = await queryRunner.manager.count(Glossary, {
          where: {
            id: glossaryId,
            active: true,
            deletedAt: IsNull(),
          },
        });
        return count > 0;
      }

      this.logger.log('Using default repository for the check');
      const count = await this.glossaryRepository.count({
        where: {
          id: glossaryId,
          active: true,
          deletedAt: IsNull(),
        },
      });

      return count > 0;
    } catch (error) {
      this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_CHECK_GLOSSARY_EXISTS,
        error,
        { glossaryId },
      );
      return false;
    }
  }

  /**
   * Find the current word of the day
   * @param customerId Optional customer ID to check if the glossary is bookmarked
   * @returns The current word of the day or null if not found
   */
  async findWordOfTheDay(customerId?: string): Promise<GlossaryDto | null> {
    try {
      this.logger.log('Finding word of the day', { customerId });

      const qb = this.glossaryRepository
        .createQueryBuilder('glossary')
        .leftJoinAndSelect(
          'glossary.translations',
          'translation',
          'translation.deleted_at IS NULL',
        )
        .where('glossary.isWordOfTheDay = true')
        .andWhere('glossary.active = true')
        .andWhere('glossary.deleted_at IS NULL');

      // If customerId is provided, check if the glossary is bookmarked by the customer
      if (customerId) {
        qb.leftJoin(
          'glossary.customerGlossary',
          'customerGlossary',
          'customerGlossary.customer_id = :customerId AND customerGlossary.deleted_at IS NULL',
          { customerId },
        );

        qb.addSelect(
          `
        CASE WHEN customerGlossary.id IS NOT NULL THEN TRUE ELSE FALSE END
      `,
          'isBookmarked',
        );
      }

      // Order by creation date to get the most recent word of the day
      qb.orderBy('glossary.createdAt', 'DESC');

      const result = await qb.getRawAndEntities();

      if (!result?.entities?.[0]) return null;

      const entity = result.entities[0];
      const isBookmarked =
        result.raw?.[0]?.isBookmarked === true ||
        result.raw?.[0]?.isBookmarked === 'true';

      return GlossaryDto.fromEntity(entity, isBookmarked);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_FIND_WORD_OF_THE_DAY,
        error,
        { customerId },
      );
    }
  }
}
