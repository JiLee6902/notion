import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { DtoResponse, PageResponse } from '@watch/common';
import { ContributorError, ErrorHandlerService } from '@watch/error';
import { AuthorResponseDto, FilterAuthorQueryRequest } from '../dto/author.dto';
import { ContributorService } from '../service/author.service';

@ApiTags('Contributor')
@Controller('/api/public/v1/author')
export class ContributorController {
  constructor(
    private readonly contributorService: ContributorService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'Get all contributors',
    description: 'Retrieve list of author contributors with filters',
  })
  @ApiResponse({
    status: 200,
    description: 'List of contributors retrieved successfully',
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getAll(@Query() filterQuery: FilterAuthorQueryRequest) {
    try {
      const result = await this.contributorService.getAll(filterQuery);
      return PageResponse.ok(result.pagination, result.contents);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ContributorError.CONTRIBUTOR_FETCH_ERROR,
        error,
        { filterQuery },
      );
    }
  }

  @Get(':id')
  async getById(
    @Param('id') id: string,
  ): Promise<DtoResponse<AuthorResponseDto>> {
    try {
      const result = await this.contributorService.getById(id);
      return DtoResponse.ok(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ContributorError.CONTRIBUTOR_FETCH_BY_ID_FAIL,
        error,
        { id },
      );
    }
  }
}
