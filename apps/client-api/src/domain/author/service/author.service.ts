import { Injectable, NotFoundException } from '@nestjs/common';
import { Page } from '@watch/common';
import { ContributorError, ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import {
  AuthorArticleMapper,
  AuthorResponseDto,
  FilterAuthorQueryRequest,
} from '../dto/author.dto';
import { ContributorRepository } from '../repository';

@Injectable()
export class ContributorService {
  constructor(
    private readonly contributorRepository: ContributorRepository,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly logger: AppLoggerService,
  ) {}

  async getAll(filter: FilterAuthorQueryRequest): Promise<Page> {
    try {
      const { data, total } = await this.contributorRepository.findAll(filter);
      this.logger.log('List data', data);

      const dataResponse = AuthorArticleMapper.toListResponse(data);
      return Page.map(dataResponse, total, filter);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ContributorError.CONTRIBUTOR_FETCH_ERROR,
        error,
        { filter },
      );
    }
  }

  async getById(id: string): Promise<AuthorResponseDto> {
    try {
      const result = await this.contributorRepository.findById(id);
      if (!result)
        throw new NotFoundException(ContributorError.CONTRIBUTOR_NOT_FOUND);
      return AuthorArticleMapper.toDtoResponse(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ContributorError.CONTRIBUTOR_GET_BY_ID_FAIL,
        error,
        { id },
      );
    }
  }
}
