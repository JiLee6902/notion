import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentCustomerId, DtoResponse, PageResponse } from '@watch/common';
import { ErrorHandlerService, RepositoryError } from '@watch/error';
import { JwtAuthGuard } from '../../auth';
import { FilterRepositoryRequest, RepositoryPublicDto } from '../dto';
import { RepositoryService } from '../service/repository.service';

@ApiTags('Repository API - Private')
@Controller('/api/private/v1/repositories')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class PrivateRepositoryController {
  constructor(
    private readonly errorHandlerService: ErrorHandlerService,

    private readonly repositoryService: RepositoryService,
  ) {}

  @Post('/:repositoryId/bookmark')
  @ApiOperation({ summary: 'Bookmark repository' })
  @ApiParam({
    name: 'repositoryId',
    type: String,
    required: true,
    description: 'Repository ID to bookmark',
  })
  @ApiResponse({
    status: 201,
    description: 'Repository bookmarked successfully',
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async bookMarkRepository(
    @CurrentCustomerId() customerId: string,
    @Param('repositoryId') repoId: string,
  ) {
    try {
      const result = await this.repositoryService.bookmarkRepository(
        customerId,
        repoId,
      );
      return DtoResponse.ok(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_BOOKMARK_REPOSITORY,
        error,
        { customerId, repoId },
      );
    }
  }

  @Delete(':repositoryId/bookmark')
  @ApiOperation({ summary: 'Remove bookmark from repository' })
  @ApiParam({
    name: 'repositoryId',
    type: String,
    required: true,
    description: 'Repository ID to remove bookmark from',
  })
  @ApiResponse({ status: 200, description: 'Bookmark removed successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async removeRepositoryBookmark(
    @CurrentCustomerId() customerId: string,
    @Param('repositoryId') repoId: string,
  ) {
    try {
      const result = await this.repositoryService.removeRepositoryBookmark(
        customerId,
        repoId,
      );
      return DtoResponse.ok(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_REMOVE_REPOSITORY_BOOKMARK,
        error,
        { customerId, repoId },
      );
    }
  }

  @ApiOperation({
    summary: 'Get user bookmarked repositories',
    description: 'Get all repositories that the current user has bookmarked',
  })
  @ApiResponse({
    status: 200,
    description: 'Bookmarked repositories retrieved successfully',
    type: PageResponse<RepositoryPublicDto>,
  })
  @ApiExtraModels(RepositoryPublicDto)
  @Get('bookmarked')
  async getBookmarkedRepositories(
    @Query() query: FilterRepositoryRequest,
    @CurrentCustomerId() userId: string,
  ): Promise<PageResponse<RepositoryPublicDto>> {
    try {
      const repositories =
        await this.repositoryService.getBookmarkedRepositories(query, userId);
      return PageResponse.ok<RepositoryPublicDto>(
        repositories.pagination,
        repositories.contents,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_GET_BOOKMARKED_REPOSITORIES,
        error,
        { userId, query },
      );
    }
  }
}
