import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CustomerGlossary, Glossary } from '@watch/database';
import { IsNull, QueryRunner, Repository } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import {
  ErrorHandlerService,
  GlossaryError,
  NotFoundException,
} from '@watch/error';
import { Page } from '@watch/common';
import { FilterGlossaryRequest, GlossaryDto } from '../dto';

@Injectable()
export class PrivateGlossaryRepository {
  constructor(
    @InjectRepository(Glossary)
    private readonly glossaryRepository: Repository<Glossary>,
    @InjectRepository(CustomerGlossary)
    private readonly customerGlossaryRepository: Repository<CustomerGlossary>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(PrivateGlossaryRepository.name);
    this.logger.setContext(PrivateGlossaryRepository.name);
    this.logger.log(`${PrivateGlossaryRepository.name} initialized`);
  }

  async createBookmarkGlossary(
    customerId: string,
    glossaryId: string,
    queryRunner: QueryRunner | null = null,
  ) {
    try {
      this.logger.log('Bookmarking glossary', { customerId, glossaryId });

      if (queryRunner) {
        await queryRunner.manager.save(CustomerGlossary, {
          customer: { id: customerId },
          glossary: { id: glossaryId },
        });
      } else {
        await this.customerGlossaryRepository.save({
          customer: { id: customerId },
          glossary: { id: glossaryId },
        });
      }
    } catch (error) {
      this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_BOOKMARK_GLOSSARY,
        error,
        { customerId, glossaryId },
      );
    }
  }

  async removeGlossaryBookmark(
    customerId: string,
    glossaryId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<void> {
    try {
      this.logger.log('Removing glossary bookmark', { customerId, glossaryId });

      let result;

      if (queryRunner) {
        this.logger.log('Using provided query runner for removing bookmark');
        result = await queryRunner.manager.delete(CustomerGlossary, {
          customer: { id: customerId },
          glossary: { id: glossaryId },
        });
      } else {
        this.logger.log('Using default repository for removing bookmark');
        result = await this.customerGlossaryRepository.delete({
          customer: { id: customerId },
          glossary: { id: glossaryId },
        });
      }

      if (result.affected === 0) {
        throw new NotFoundException(GlossaryError.GLOSSARY_BOOKMARK_NOT_FOUND);
      }
    } catch (error) {
      this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_REMOVE_GLOSSARY_BOOKMARK,
        error,
        { customerId, glossaryId },
      );
      throw error; // Re-throw to allow transaction rollback
    }
  }

  async getCustomerGlossaryBookmarks(customerId: string): Promise<Glossary[]> {
    try {
      this.logger.log('Getting customer glossary bookmarks', { customerId });

      const bookmarks = await this.customerGlossaryRepository.find({
        where: {
          customer: { id: customerId },
        },
        relations: ['customer', 'glossary'],
      });

      if (!bookmarks.length) {
        return [];
      }

      const glossaryIds = bookmarks.map((bookmark) => bookmark.glossary.id);

      const glossaries = await this.glossaryRepository
        .createQueryBuilder('glossary')
        .leftJoinAndSelect('glossary.translations', 'translation')
        .where('glossary.id IN (:...ids)', { ids: glossaryIds })
        .andWhere('glossary.active = :active', { active: true })
        .getMany();

      return glossaries;
    } catch (error) {
      this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_GET_CUSTOMER_GLOSSARY_BOOKMARKS,
        error,
        { customerId },
      );
    }
  }

  async isGlossaryBookmarked(
    glossaryId: string,
    customerId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<boolean> {
    try {
      this.logger.log('Checking if glossary is bookmarked', {
        glossaryId,
        customerId,
      });

      if (queryRunner) {
        this.logger.log('Using provided query runner for the check');
        return await queryRunner.manager.exists('customer_glossary', {
          where: {
            glossary: { id: glossaryId },
            customer: { id: customerId },
            deletedAt: IsNull(),
          },
        });
      }
      this.logger.log('Using default repository for the check');
      return await this.customerGlossaryRepository.exists({
        where: {
          glossary: { id: glossaryId },
          customer: { id: customerId },
          deletedAt: IsNull(),
        },
      });
    } catch (error) {
      this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_CHECK_GLOSSARY_BOOKMARKED,
        error,
        { glossaryId, customerId },
      );
    }
  }

  /**
   * Get bookmarked glossaries for a specific user
   * @param query Filter request with user ID and pagination
   * @returns Page of bookmarked glossaries
   */
  async getBookmarkedGlossaries(query: FilterGlossaryRequest): Promise<Page> {
    try {
      this.logger.log('Getting bookmarked glossaries from repository', {
        query,
      });

      const queryBuilder =
        this.glossaryRepository.createQueryBuilder('glossary');

      // Join with customer_glossary to get only bookmarked glossaries
      queryBuilder
        .innerJoin(
          'glossary.customerGlossary',
          'customerGlossary',
          'customerGlossary.customer_id = :customerId AND customerGlossary.deleted_at IS NULL',
          { customerId: query.currentUserId },
        )
        .leftJoinAndSelect(
          'glossary.translations',
          'translations',
          'translations.deleted_at IS NULL',
        )
        .where('glossary.active = true')
        .andWhere('glossary.deleted_at IS NULL');

      // Add search functionality if keyword is provided
      if (query.keyword) {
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

      // Always include bookmark status (will be true for all results)
      queryBuilder.addSelect('true', 'isBookmarked');

      // Apply ordering
      queryBuilder.orderBy(`glossary.${query.sort_by}`, query.sort_direction);

      // Get total count
      const total = await queryBuilder.getCount();

      // Apply pagination
      queryBuilder.skip((query.page - 1) * query.limit).take(query.limit);

      const { entities, raw } = await queryBuilder.getRawAndEntities();

      const contents = entities.map((entity) => {
        return GlossaryDto.fromEntity(entity, true); // All results are bookmarked
      });

      this.logger.log('Bookmarked glossaries retrieved successfully', {
        total,
        returned: contents.length,
        customerId: query.currentUserId,
      });

      return Page.map(contents, total, query);
    } catch (error) {
      this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_GET_BOOKMARKED_GLOSSARIES,
        error,
        { query },
      );
    }
  }
}
