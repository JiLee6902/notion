import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import {
  BadRequestException,
  ErrorHandlerService,
  GlossaryError,
  NotFoundException,
} from '@watch/error';
import {
  PrivateGlossaryRepository,
  PublicGlossaryRepository,
} from '../repository';
import { Glossary } from '@watch/database';
import { FilterGlossaryRequest, GlossaryDto } from '../dto';
import { DataSource, QueryRunner } from 'typeorm';

@Injectable()
export class PrivateGlossaryService {
  constructor(
    private readonly privateGlossaryRepository: PrivateGlossaryRepository,
    private readonly publicGlossaryRepository: PublicGlossaryRepository,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly dataSource: DataSource,
  ) {
    this.errorHandlerService.setContext(PrivateGlossaryService.name);
    this.logger.setContext(PrivateGlossaryService.name);
    this.logger.log(`${PrivateGlossaryService.name} initialized`);
  }

  /**
   * Bookmark a glossary for a customer
   * @param customerId The ID of the customer
   * @param glossaryId The ID of the glossary to bookmark
   * @returns The bookmarked glossary
   */
  async bookmarkGlossary(
    customerId: string,
    glossaryId: string,
  ): Promise<GlossaryDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.startTransaction();

    try {
      this.logger.log('Bookmarking glossary', { customerId, glossaryId });

      // Check if the glossary exists
      await this.checkIfGlossaryExists(glossaryId, queryRunner);

      // Check if the glossary is already bookmarked
      await this.checkIfGlossaryIsBookmarked(
        glossaryId,
        customerId,
        queryRunner,
      );

      // Only create a new bookmark if it doesn't already exist
      await this.privateGlossaryRepository.createBookmarkGlossary(
        customerId,
        glossaryId,
        queryRunner,
      );

      // Commit the transaction
      await queryRunner.commitTransaction();
      this.logger.log(
        'Transaction committed successfully for bookmarking glossary',
      );

      // Return the bookmarked glossary
      return await this.getGlossaryById(glossaryId, customerId);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_BOOKMARK_GLOSSARY,
        error,
        { customerId, glossaryId },
      );
    } finally {
      // Release the query runner regardless of the outcome
      await queryRunner.release();
    }
  }

  /**
   * Remove a glossary bookmark for a customer
   * @param customerId The ID of the customer
   * @param glossaryId The ID of the glossary to unbookmark
   */
  async removeGlossaryBookmark(
    customerId: string,
    glossaryId: string,
  ): Promise<GlossaryDto> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.startTransaction();

    try {
      this.logger.log('Removing glossary bookmark', { customerId, glossaryId });

      // Check if the glossary exists
      await this.checkIfGlossaryExists(glossaryId, queryRunner);

      // Check if the glossary is not bookmarked
      await this.checkIfGlossaryIsNotBookmarked(
        glossaryId,
        customerId,
        queryRunner,
      );

      // Remove the bookmark using the transaction
      await this.privateGlossaryRepository.removeGlossaryBookmark(
        customerId,
        glossaryId,
        queryRunner,
      );

      // Commit the transaction
      await queryRunner.commitTransaction();
      this.logger.log(
        'Transaction committed successfully for removing glossary bookmark',
      );

      // Return the unbookmarked glossary
      return await this.getGlossaryById(glossaryId, customerId);
    } catch (error) {
      // Rollback the transaction in case of error
      await queryRunner.rollbackTransaction();
      throw this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_REMOVE_GLOSSARY_BOOKMARK,
        error,
        { customerId, glossaryId },
      );
    } finally {
      // Release the query runner regardless of the outcome
      await queryRunner.release();
    }
  }

  /**
   * Get all glossary bookmarks for a customer
   * @param customerId The ID of the customer
   * @returns An array of glossaries bookmarked by the customer
   */
  async getCustomerGlossaryBookmarks(customerId: string): Promise<Glossary[]> {
    try {
      this.logger.log('Getting customer glossary bookmarks', { customerId });

      return await this.privateGlossaryRepository.getCustomerGlossaryBookmarks(
        customerId,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_GET_CUSTOMER_GLOSSARY_BOOKMARKS,
        error,
        { customerId },
      );
    }
  }

  /**
   * Get a glossary by ID
   * @param id The ID of the glossary to retrieve
   * @param customerId The ID of the customer making the request
   * @returns The glossary with the specified ID
   */
  async getGlossaryById(id: string, customerId?: string): Promise<GlossaryDto> {
    try {
      this.logger.log('Getting glossary by ID', { id, customerId });

      const glossary = await this.publicGlossaryRepository.findGlossaryDtoById(
        id,
        customerId,
      );

      if (!glossary) {
        throw new NotFoundException(GlossaryError.GLOSSARY_NOT_FOUND);
      }

      this.logger.log(`Glossary found successfully`, { glossary, customerId });
      return glossary;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_FIND_GLOSSARY_BY_ID,
        error,
        { id, customerId },
      );
    }
  }

  /**
   * Check if a glossary exists by ID
   * @param glossaryId The ID of the glossary to check
   * @param queryRunner Optional query runner for transaction management
   * @exception NotFoundException if the glossary does not exist
   */
  async checkIfGlossaryExists(
    glossaryId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<void> {
    this.logger.log('Checking if glossary exists', { glossaryId });
    // Check if a glossary exists using the transaction
    const glossary = await this.publicGlossaryRepository.existsGlossaryById(
      glossaryId,
      queryRunner,
    );

    // If the glossary does not exist, throw a NotFoundException
    if (!glossary) {
      throw new NotFoundException(GlossaryError.GLOSSARY_NOT_FOUND);
    }
  }

  /**
   * Check if a glossary is already bookmarked by a customer
   * @param glossaryId The ID of the glossary to check
   * @param customerId The ID of the customer
   * @param queryRunner Optional query runner for transaction management
   * @exception BadRequestException if the glossary is already bookmarked
   */
  async checkIfGlossaryIsBookmarked(
    glossaryId: string,
    customerId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<void> {
    this.logger.log('Checking if glossary is bookmarked', {
      customerId,
      glossaryId,
    });
    // Check if the glossary is already bookmarked by the customer
    const isBookmarked =
      await this.privateGlossaryRepository.isGlossaryBookmarked(
        glossaryId,
        customerId,
        queryRunner,
      );

    // If the glossary is already bookmarked, throw a BadRequestException
    if (isBookmarked) {
      this.logger.log('Glossary is already bookmarked', {
        customerId,
        glossaryId,
      });
      throw new BadRequestException(GlossaryError.GLOSSARY_ALREADY_BOOKMARKED);
    }
  }

  /**
   * Check if a glossary is not bookmarked by a customer
   * @param glossaryId The ID of the glossary to check
   * @param customerId The ID of the customer
   * @param queryRunner Optional query runner for transaction management
   * @exception BadRequestException if the glossary is not bookmarked
   */
  async checkIfGlossaryIsNotBookmarked(
    glossaryId: string,
    customerId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<void> {
    this.logger.log('Checking if glossary is not bookmarked', {
      customerId,
      glossaryId,
    });
    const isBookmarked =
      await this.privateGlossaryRepository.isGlossaryBookmarked(
        glossaryId,
        customerId,
        queryRunner,
      );

    // If the glossary is not bookmarked, throw a BadRequestException
    if (!isBookmarked) {
      this.logger.log('Glossary is not bookmarked', { customerId, glossaryId });
      throw new BadRequestException(GlossaryError.GLOSSARY_NOT_BOOKMARKED);
    }
  }

  /**
   * Get bookmarked glossaries for the current user
   * @param query Filter request with pagination and search
   * @returns Page of bookmarked glossaries
   */
  async getBookmarkedGlossaries(query: FilterGlossaryRequest) {
    try {
      this.logger.log('Getting bookmarked glossaries', { query });

      if (!query.currentUserId) {
        throw new Error('User ID is required');
      }

      return await this.privateGlossaryRepository.getBookmarkedGlossaries(
        query,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_GET_BOOKMARKED_GLOSSARIES,
        error,
        { query },
      );
    }
  }
}
