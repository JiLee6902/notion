import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PageResponse } from '@watch/common';
import { ErrorHandlerService, TagError } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { FilterTagRequest, TagDto } from '../dto/tag.dto';
import { TagService } from '../service';

@ApiTags('Tag API')
@Controller('/api/public/v1/tags')
export class TagPublicController {
  constructor(
    private readonly tagService: TagService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(TagPublicController.name);
    this.logger.setContext(TagPublicController.name);
    logger.log(`${TagPublicController.name} initialized`);
  }

  @Get()
  @ApiOperation({ summary: 'Filter tags' })
  @ApiResponse({
    status: 200,
    description: 'Tags found successfully',
    type: PageResponse,
  })
  async filterTags(
    @Query() query: FilterTagRequest,
  ): Promise<PageResponse<TagDto>> {
    this.logger.log('Filter tags', { query });
    try {
      const page = await this.tagService.filter(query);
      this.logger.log('Tags found successfully', { page });
      return PageResponse.ok(page.pagination, page.contents);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        TagError.ERROR_WHILE_FILTER_TAGS,
        error,
        { query },
      );
    }
  }
}
