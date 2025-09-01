import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { HandbookRepository } from '../repository';
import {
  FilterHandbookRequest,
  HandbookDetailDto,
  HandbookFilterResponse,
} from '../dto';
import {
  ErrorHandlerService,
  HandbookError,
  NotFoundException,
} from '@watch/error';
import { Page } from '@watch/common';

@Injectable()
export class HandbookService {
  constructor(
    private handbookRepository: HandbookRepository,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(HandbookService.name);
    this.errorHandlerService.setContext(HandbookService.name);
    this.logger.log(`${HandbookService.name} initialized`);
  }

  /**
   * Retrieves a handbook by its ID
   * @param id The unique identifier of the handbook
   * @returns Promise<HandbookDetailDto> The handbook details
   * @throws NotFoundException if the handbook is not found
   */
  async getHandbookById(id: string): Promise<HandbookDetailDto> {
    try {
      this.logger.log('Getting handbook by ID', { id });
      const handbook = await this.handbookRepository.findHandbookById(id);
      if (!handbook) {
        throw new NotFoundException(HandbookError.HANDBOOK_NOT_FOUND);
      }
      return HandbookDetailDto.fromEntity(handbook);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        HandbookError.ERROR_WHILE_FIND_HANDBOOK_BY_ID,
        error,
        { id },
      );
    }
  }

  /**
   * Filter handbooks based on provided query parameters
   * @param query FilterHandbookRequest containing search parameters and pagination info
   * @returns Promise<Page> Paginated list of filtered handbooks
   * @throws HandbookError.ERROR_WHILE_FILTER_HANDBOOKS if filtering fails
   */
  async filter(query: FilterHandbookRequest) {
    try {
      this.logger.log('Filtering handbooks', { query });
      const [entities, total] = await this.handbookRepository.filter(query);

      // Convert entities to DTOs using HandbookDto.fromEntity
      // Use a more efficient approach for large result sets
      const contents = new Array(entities.length);
      for (let i = 0; i < entities.length; i++) {
        contents[i] = HandbookFilterResponse.fromEntity(entities[i]);
      }
      return await Page.map(contents, total, query);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        HandbookError.ERROR_WHILE_FILTER_HANDBOOKS,
        error,
        { query },
      );
    }
  }

  /**
   * Retrieves the currently picked handbook
   * @returns Promise<HandbookFilterResponse> The picked handbook details
   * @throws NotFoundException if no handbook is found
   */
  async getPickedHandbook(): Promise<HandbookFilterResponse | null> {
    try {
      this.logger.log('Getting picked handbook');
      const handbook = await this.handbookRepository.getPickedHandbook();
      if (!handbook) {
        return null;
      }
      return HandbookFilterResponse.fromEntity(handbook);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        HandbookError.ERROR_WHILE_GET_PICKED_HANDBOOK,
        error,
      );
    }
  }
}
