import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { JwtAuthGuard } from '../../auth';
import { ErrorHandlerService, ProfileError } from '@watch/error';
import { SearchGlobalRequest, SearchGlobalResponse } from '../dto';
import { DtoResponse } from '@watch/common';
import { GlobalSearchRepository } from '../repository/global-search.repository';
import { GlobalSearchService } from '../service';

@ApiTags('Global Search - Public')
@Controller('/api/public/v1/global-search')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class GlobalSearchController {
  constructor(
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly globalSearchService: GlobalSearchService,
  ) {
    this.logger.setContext(GlobalSearchController.name);
    this.errorHandlerService.setContext(GlobalSearchController.name);
    logger.log(`${GlobalSearchController.name} initialized`);
  }

  @ApiOperation({
    summary: 'Global search',
    description: 'Search for profiles, products, and glossary terms globally',
  })
  @ApiResponse({
    status: 200,
    description: 'Profiles found successfully',
    type: SearchGlobalResponse,
  })
  @Get()
  async globalSearch(
    @Query() query: SearchGlobalRequest,
    @Req() req?: any,
  ): Promise<DtoResponse<SearchGlobalResponse>> {
    this.logger.log('Global search', { query });
    try {
      const customerId = req?.user?.id;
      if (customerId) {
        query.customerId = customerId;
      }
      const results = await this.globalSearchService.globalSearch(query);
      return DtoResponse.ok(results);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ProfileError.ERROR_WHILE_FILTER_PROFILES,
        error,
        { query },
      );
    }
  }
}
