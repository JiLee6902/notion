import { Injectable } from '@nestjs/common';
import { ErrorHandlerService, TagError } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { FilterTagRequest } from '../dto';
import { TagRepository } from '../repository';

@Injectable()
export class TagService {
  constructor(
    private readonly tagRepository: TagRepository,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly logger: AppLoggerService,
  ) {
    this.errorHandlerService.setContext(TagService.name);
    this.logger.setContext(TagService.name);
    this.logger.log(`${TagService.name} initialized`);
  }

  async filter(query: FilterTagRequest) {
    try {
      return await this.tagRepository.filter(query);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        TagError.ERROR_WHILE_FILTER_TAGS,
        error,
        { query },
      );
    }
  }
}
