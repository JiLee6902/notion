import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { DtoResponse, PageResponse } from '@watch/common';
import { CurrentCustomerId } from '@watch/common/decorators/customer.decorater';
import { ErrorHandlerService, RepositoryError } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { JwtAuthGuard } from '../../auth';
import {
  FilterRepositoryRequest,
  RepositoryPublicDto,
} from '../dto/repository.dto';
import { RepositoryService } from '../service/repository.service';

@ApiTags('Repository API - Public')
@Controller('/api/public/v1/repositories')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@ApiExtraModels(RepositoryPublicDto)
export class PublicRepositoryController {
  constructor(
    private readonly RepositoryService: RepositoryService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(PublicRepositoryController.name);
    this.errorHandlerService.setContext(PublicRepositoryController.name);
    this.logger.log(`${PublicRepositoryController.name} initialized`);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all repository ',
    description: 'Get a paginated list of repository  with filtering options',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved repository',
    type: PageResponse<RepositoryPublicDto>,
  })
  async filterRepositories(
    @Query() query: FilterRepositoryRequest,
    @CurrentCustomerId() customerId: string,
  ): Promise<PageResponse<RepositoryPublicDto>> {
    this.logger.log('Filtering repository', { query });
    try {
      const repositories = await this.RepositoryService.filterRepositories(
        query,
        customerId,
      );
      return PageResponse.ok<RepositoryPublicDto>(
        repositories.pagination,
        repositories.contents,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_FILTER_REPOSITORIES,
        error,
        { query },
      );
    }
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get repository by ID',
    description: 'Get a repository by its ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved repository',
    type: RepositoryPublicDto,
  })
  async getRepositoryById(
    @Param('id') id: string,
    @CurrentCustomerId() customerId: string,
  ): Promise<DtoResponse<RepositoryPublicDto>> {
    this.logger.log('Getting repository by ID', { id });
    try {
      const repository = await this.RepositoryService.getRepositoryById(
        id,
        customerId,
      );
      return DtoResponse.ok<RepositoryPublicDto>(repository);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_FIND_REPOSITORY_BY_ID,
        error,
        { id },
      );
    }
  }
}
