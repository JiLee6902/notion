import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import {
  ErrorHandlerService,
  GlossaryError,
  NotFoundException,
} from '@watch/error';
import { PublicGlossaryRepository } from '../repository';
import { FilterGlossaryRequest, GlossaryDto } from '../dto';

@Injectable()
export class PublicGlossaryService {
  constructor(
    private readonly publicGlossaryRepository: PublicGlossaryRepository,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(PublicGlossaryService.name);
    this.logger.setContext(PublicGlossaryService.name);
    this.logger.log(`${PublicGlossaryService.name} initialized`);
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
   * Filter glossaries based on the provided query
   * @param query
   */
  async filter(query: FilterGlossaryRequest) {
    try {
      this.logger.log('Filtering glossaries', { query });
      return await this.publicGlossaryRepository.filter(query);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_FILTER_GLOSSARYS,
        error,
        { query },
      );
    }
  }

  /**
   * Get the current word of the day
   * @param customerId The ID of the customer making the request
   * @returns The current word of the day
   */
  async getWordOfTheDay(customerId?: string): Promise<GlossaryDto> {
    try {
      this.logger.log('Getting word of the day', { customerId });

      const glossary =
        await this.publicGlossaryRepository.findWordOfTheDay(customerId);

      if (!glossary) {
        throw new NotFoundException(GlossaryError.WORD_OF_THE_DAY_NOT_FOUND);
      }

      this.logger.log(`Word of the day found successfully`, {
        glossary,
        customerId,
      });
      return glossary;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_FIND_WORD_OF_THE_DAY,
        error,
        { customerId },
      );
    }
  }
}
