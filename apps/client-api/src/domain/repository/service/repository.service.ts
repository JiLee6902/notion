import { BadRequestException, Injectable } from '@nestjs/common';
import { Page } from '@watch/common';
import {
  ErrorHandlerService,
  GlossaryError,
  RepositoryError,
} from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { DataSource, QueryRunner } from 'typeorm';
import {
  FilterRepositoryRequest,
  RepositoryPublicDto,
} from '../dto/repository.dto';
import { RepositoryRepository } from '../repository/repository.repository';

@Injectable()
export class RepositoryService {
  constructor(
    private readonly repositoryRepository: RepositoryRepository,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly dataSource: DataSource,
  ) {
    this.logger.setContext(RepositoryService.name);
    this.errorHandlerService.setContext(RepositoryService.name);
    this.logger.log(`${RepositoryService.name} initialized`);
  }

  async getBookmarkedRepositories(
    query: FilterRepositoryRequest,
    customerId: string,
  ) {
    try {
      const { data, total } =
        await this.repositoryRepository.findBookmarkedRepositories(
          query,
          customerId,
        );
      const dataResponse = data.map((e) =>
        RepositoryPublicDto.fromEntity({ ...e, isBookmarked: true }),
      );
      return Page.map(dataResponse, total, query);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_FIND_REPOSITORIES,
        error,
        query,
      );
    }
  }

  async getRepositoryById(
    id: string,
    customerId?: string,
  ): Promise<RepositoryPublicDto> {
    try {
      this.logger.log('Getting repository by ID', { id });
      const repository = await this.repositoryRepository.findRepositoryDtoById(
        id,
        customerId,
      );
      if (!repository) {
        throw this.errorHandlerService.handleError(
          RepositoryError.REPOSITORY_NOT_FOUND,
          new Error('Repository not found'),
          { id },
        );
      }
      return RepositoryPublicDto.fromEntity(repository);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_FIND_REPOSITORY_BY_ID,
        error,
        { id },
      );
    }
  }

  async bookmarkRepository(
    customerId: string,
    repositoryId: string,
  ): Promise<RepositoryPublicDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.startTransaction();

    try {
      await this.getRepositoryById(repositoryId);

      await this.checkIfRepositoryIsBookmarked(
        repositoryId,
        customerId,
        queryRunner,
      );

      await this.repositoryRepository.createBookmarkRepository(
        customerId,
        repositoryId,
        queryRunner,
      );

      await queryRunner.commitTransaction();
      this.logger.log(
        'Transaction committed successfully for bookmarking repository',
      );

      return await this.getRepositoryById(repositoryId, customerId);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_BOOKMARK_GLOSSARY,
        error,
        { customerId, repositoryId },
      );
    } finally {
      // Release the query runner regardless of the outcome
      await queryRunner.release();
    }
  }

  async removeRepositoryBookmark(
    customerId: string,
    repositoryId: string,
  ): Promise<RepositoryPublicDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.startTransaction();

    try {
      this.logger.log('Removing repository bookmark', {
        customerId,
        repositoryId,
      });

      // Check if the repository exists
      await this.getRepositoryById(repositoryId);

      // Check if the repository is not bookmarked
      await this.checkIfRepositoryIsNotBookmarked(
        repositoryId,
        customerId,
        queryRunner,
      );

      // Remove the bookmark using the transaction
      await this.repositoryRepository.removeRepositoryBookmark(
        customerId,
        repositoryId,
        queryRunner,
      );

      // Commit the transaction
      await queryRunner.commitTransaction();
      this.logger.log(
        'Transaction committed successfully for removing repository bookmark',
      );

      // Return the unbookmarked repository
      return await this.getRepositoryById(repositoryId, customerId);
    } catch (error) {
      // Rollback the transaction in case of error
      await queryRunner.rollbackTransaction();
      throw this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_REMOVE_REPOSITORY_BOOKMARK,
        error,
        { customerId, repositoryId },
      );
    } finally {
      // Release the query runner regardless of the outcome
      await queryRunner.release();
    }
  }

  async filterRepositories(
    query: FilterRepositoryRequest,
    customerId?: string,
  ): Promise<Page> {
    try {
      this.logger.log('Filtering repositories', { customerId });
      const Page = await this.repositoryRepository.filter(query, customerId);
      return Page;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_FILTER_REPOSITORIES,
        error,
        { query },
      );
    }
  }

  async checkIfRepositoryIsBookmarked(
    repositpyOd: string,
    customerId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<void> {
    this.logger.log('Checking if glossary is bookmarked', {
      customerId,
      repositpyOd,
    });
    const isBookmarked = await this.repositoryRepository.isRepositoryBookmarked(
      repositpyOd,
      customerId,
      queryRunner,
    );

    if (isBookmarked) {
      this.logger.log('Glossary is already bookmarked', {
        customerId,
        repositpyOd,
      });
      throw new BadRequestException(GlossaryError.GLOSSARY_ALREADY_BOOKMARKED);
    }
  }

  async checkIfRepositoryIsNotBookmarked(
    repositoryId: string,
    customerId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<void> {
    this.logger.log('Checking if repository is not bookmarked', {
      customerId,
      repositoryId,
    });

    const isBookmarked = await this.repositoryRepository.isRepositoryBookmarked(
      repositoryId,
      customerId,
      queryRunner,
    );

    if (!isBookmarked) {
      this.logger.log('Repository is not bookmarked', {
        customerId,
        repositoryId,
      });
      throw new BadRequestException(RepositoryError.REPOSITORY_NOT_BOOKMARKED);
    }
  }
}
