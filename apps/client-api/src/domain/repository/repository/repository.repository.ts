import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Page } from '@watch/common';
import { RepositoryData } from '@watch/database';
import { CustomerRepository } from '@watch/database/entities/customer-repository.entity';
import { ErrorHandlerService, RepositoryError } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { IsNull, QueryRunner, Repository } from 'typeorm';
import {
  FilterRepositoryRequest,
  RepositoryPublicDto,
  RepositoryWithBookmarkDto,
} from '../dto/repository.dto';
@Injectable()
export class RepositoryRepository {
  constructor(
    @InjectRepository(RepositoryData)
    private readonly repositoryRepository: Repository<RepositoryData>,
    @InjectRepository(CustomerRepository)
    private readonly customerRepositoryRepository: Repository<CustomerRepository>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(RepositoryRepository.name);
    this.logger.setContext(RepositoryRepository.name);
    this.logger.log(`${RepositoryRepository.name} initialized`);
  }

  async isRepositoryBookmarked(
    repositoryId: string,
    customerId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<boolean> {
    try {
      this.logger.log('Checking if repository is bookmarked', {
        repositoryId,
        customerId,
      });

      if (queryRunner) {
        return await queryRunner.manager.exists('customer_repository', {
          where: {
            repository: { id: repositoryId },
            customer: { id: customerId },
            deletedAt: IsNull(),
          },
        });
      }

      this.logger.log('Using default repository for the check');
      return await this.customerRepositoryRepository.exists({
        where: {
          repository: { id: repositoryId },
          customer: { id: customerId },
          deletedAt: IsNull(),
        },
      });
    } catch (error) {
      this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_CHECK_REPOSITORY_BOOKMARKED,
        error,
        { repositoryId, customerId },
      );
    }
  }

  async findRepositoryDtoById(
    id: string,
    customerId?: string,
  ): Promise<RepositoryWithBookmarkDto | null> {
    try {
      this.logger.log('Finding repository by id', { id, customerId });

      const qb = this.repositoryRepository
        .createQueryBuilder('repository')
        .leftJoinAndSelect(
          'repository.repositoryTranslations',
          'translation',
          'translation.deleted_at IS NULL',
        )
        .where('repository.id = :id', { id })
        .andWhere('repository.active = true')
        .andWhere('repository.deleted_at IS NULL');

      // Nếu có customerId thì join thêm để check bookmark
      if (customerId) {
        qb.leftJoin(
          'repository.customerRepositories',
          'customerRepository',
          'customerRepository.customer_id = :customerId AND customerRepository.deleted_at IS NULL',
          { customerId },
        );

        qb.addSelect(
          `
        CASE WHEN customerRepository.id IS NOT NULL THEN TRUE ELSE FALSE END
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
      return { ...entity, isBookmarked };
    } catch (error) {
      this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_FIND_REPOSITORY_BY_ID,
        error,
        { id, customerId },
      );
      return null;
    }
  }

  async createBookmarkRepository(
    customerId: string,
    repositoryId: string,
    queryRunner: QueryRunner | null = null,
  ) {
    try {
      this.logger.log('Bookmarking repository', { customerId, repositoryId });

      if (queryRunner) {
        await queryRunner.manager.save(CustomerRepository, {
          customer: { id: customerId },
          repository: { id: repositoryId },
        });
      } else {
        await this.customerRepositoryRepository.save({
          customer: { id: customerId },
          repository: { id: repositoryId },
        });
      }
    } catch (error) {
      this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_BOOKMARK_REPOSITORY,
        error,
        { customerId, repositoryId },
      );
    }
  }

  async removeRepositoryBookmark(
    customerId: string,
    repositoryId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<void> {
    try {
      this.logger.log('Removing repository bookmark', {
        customerId,
        repositoryId,
      });

      let result;

      if (queryRunner) {
        this.logger.log('Using provided query runner for removing bookmark');
        result = await queryRunner.manager.delete(CustomerRepository, {
          customer: { id: customerId },
          repository: { id: repositoryId },
        });
      } else {
        this.logger.log('Using default repository for removing bookmark');
        result = await this.customerRepositoryRepository.delete({
          customer: { id: customerId },
          repository: { id: repositoryId },
        });
      }

      if (result.affected === 0) {
        throw new NotFoundException(
          RepositoryError.REPOSITORY_BOOKMARK_NOT_FOUND,
        );
      }
    } catch (error) {
      this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_REMOVE_REPOSITORY_BOOKMARK,
        error,
        { customerId, repositoryId },
      );
      throw error; // Re-throw to allow transaction rollback
    }
  }

  async findBookmarkedRepositories(
    query: FilterRepositoryRequest,
    customerId: string,
  ) {
    try {
      this.logger.log('Getting bookmarked repositories from repository', {
        query,
      });

      const queryBuilder =
        this.repositoryRepository.createQueryBuilder('repository');

      // Join with customer_repository to get only bookmarked repositories
      queryBuilder
        .innerJoin(
          'repository.customerRepositories',
          'customerRepository',
          'customerRepository.customer_id = :customerId AND customerRepository.deleted_at IS NULL',
          { customerId: customerId },
        )
        .leftJoinAndSelect(
          'repository.repositoryTranslations',
          'translations',
          'translations.deleted_at IS NULL',
        )
        .where('repository.active = true')
        .andWhere('repository.deleted_at IS NULL');

      // Add search functionality if keyword is provided
      if (query.keyword) {
        const searchPattern = query.keyword
          .split(/\s+/)
          .map((term) => `${term}:*`)
          .join(' & ');

        const likePattern = `%${query.keyword}%`;

        if (query.language) {
          queryBuilder.andWhere(
            `
          EXISTS (
            SELECT 1 FROM repository_translation rt
            WHERE rt.repository_id = repository.id
            AND rt.language = :language
            AND rt.deleted_at IS NULL
            AND (
              rt.search_vector @@ to_tsquery('simple', :searchPattern)
              OR
              rt.title ILIKE :likePattern
            )
          )
        `,
            { language: query.language, searchPattern, likePattern },
          );
        } else {
          queryBuilder.andWhere(
            `
          EXISTS (
            SELECT 1 FROM repository_translation rt
            WHERE rt.repository_id = repository.id
            AND rt.deleted_at IS NULL
            AND (
              rt.search_vector @@ to_tsquery('simple', :searchPattern)
              OR
              rt.title ILIKE :likePattern
            )
          )
        `,
            { searchPattern, likePattern },
          );
        }
      }

      // All results are already bookmarked
      queryBuilder.addSelect('true', 'isBookmarked');

      // Apply ordering
      queryBuilder.orderBy(`repository.${query.sort_by}`, query.sort_direction);

      // Get total count
      const total = await queryBuilder.getCount();

      // Apply pagination
      queryBuilder.skip((query.page - 1) * query.limit).take(query.limit);

      const { entities, raw } = await queryBuilder.getRawAndEntities();

      return { data: entities, total };
    } catch (error) {
      this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_GET_BOOKMARKED_REPOSITORIES,
        error,
        { query },
      );
    }
  }

  async filter(
    query: FilterRepositoryRequest,
    currentUserId?: string,
  ): Promise<Page> {
    try {
      this.logger.log('Filtering repositories', { query });

      const queryBuilder = this.repositoryRepository
        .createQueryBuilder('repository')
        .leftJoinAndSelect(
          'repository.repositoryTranslations',
          'translations',
          'translations.deleted_at IS NULL',
        )
        .where('repository.active = true')
        .andWhere('repository.deleted_at IS NULL');

      // Join customerRepositories to compute bookmark status
      if (currentUserId) {
        queryBuilder
          .leftJoin(
            'repository.customerRepositories',
            'customerRepository',
            'customerRepository.customer_id = :customerId AND customerRepository.deleted_at IS NULL',
            { customerId: currentUserId },
          )
          .addSelect(
            `
        CASE
          WHEN customerRepository.id IS NOT NULL THEN TRUE
          ELSE FALSE
        END`,
            'isBookmarked',
          );
      }

      // Keyword search
      if (query.keyword) {
        const searchPattern = query.keyword
          .split(/\s+/)
          .map((term) => `${term}:*`)
          .join(' & ');

        const likePattern = `%${query.keyword}%`;

        if (query.language) {
          queryBuilder.andWhere(
            `
          EXISTS (
            SELECT 1 FROM repository_translation rt
            WHERE rt.repository_id = repository.id
            AND rt.language = :language
            AND rt.deleted_at IS NULL
            AND (
              rt.search_vector @@ to_tsquery('simple', :searchPattern)
              OR
              rt.title ILIKE :likePattern
            )
          )
        `,
            { language: query.language, searchPattern, likePattern },
          );
        } else {
          queryBuilder.andWhere(
            `
          EXISTS (
            SELECT 1 FROM repository_translation rt
            WHERE rt.repository_id = repository.id
            AND rt.deleted_at IS NULL
            AND (
              rt.search_vector @@ to_tsquery('simple', :searchPattern)
              OR
              rt.title ILIKE :likePattern
            )
          )
        `,
            { searchPattern, likePattern },
          );
        }
      }

      // Filter by section
      if (query.section) {
        queryBuilder.andWhere('repository.section = :section', {
          section: query.section,
        });
      }

      // Filter by subSection
      if (query.subSection) {
        queryBuilder.andWhere('repository.subSection = :subSection', {
          subSection: query.subSection,
        });
      }

      // Sort and paginate
      queryBuilder
        .orderBy(`repository.${query.sort_by}`, query.sort_direction)
        .skip((query.page - 1) * query.limit)
        .take(query.limit);

      const { entities, raw } = await queryBuilder.getRawAndEntities();
      const total = await queryBuilder.getCount();

      const contents = entities.map((entity, idx) => {
        const isBookmarked =
          raw?.[idx]?.isBookmarked === true ||
          raw?.[idx]?.isBookmarked === 'true';
        console.log('check isBookmarked', isBookmarked);
        return RepositoryPublicDto.fromEntity({ ...entity, isBookmarked });
      });

      return Page.map(contents, total, query);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_FILTER_REPOSITORIES,
        error,
        { query },
      );
    }
  }
}
