import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { DtoResponse, PageResponse } from '@watch/common';
import { ErrorHandlerService } from '@watch/error';
import { CategoryArticleError } from '@watch/error/message/category-article-error.message';
import { AppLoggerService } from '@watch/logger';
import {
  CategoryArticleDto,
  CategoryArticleListRequest,
} from '../dto/category-article.dto';
import { CategoryArticleService } from '../service/category-article.service';

@ApiTags('Category Articles')
@Controller('/api/public/v1/category-articles')
export class CategoryArticleController {
  constructor(
    private readonly categoryArticleService: CategoryArticleService,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(CategoryArticleController.name);
    this.errorHandlerService.setContext(CategoryArticleController.name);
  }

  @Get()
  @ApiOperation({ summary: 'Get all category articles' })
  @ApiOkResponse({
    type: PageResponse,
    description: 'List of category articles',
    isArray: false,
  })
  async getAll(
    @Query() query: CategoryArticleListRequest,
  ): Promise<PageResponse<CategoryArticleDto>> {
    try {
      const page = await this.categoryArticleService.getAll(query);
      return PageResponse.ok<CategoryArticleDto>(
        page.pagination,
        page.contents,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CategoryArticleError.ERROR_WHILE_GET_ALL_CATEGORY_ARTICLE,
        error,
        { query },
      );
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get category article by id' })
  @ApiOkResponse({
    type: DtoResponse,
    description: 'Category article detail',
    isArray: false,
  })
  @ApiParam({ name: 'id', type: String, description: 'Category Article ID' })
  async getById(
    @Param('id') id: string,
  ): Promise<DtoResponse<CategoryArticleDto>> {
    try {
      const data = await this.categoryArticleService.getById(id);
      return DtoResponse.ok(data);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CategoryArticleError.ERROR_WHILE_GET_CATEGORY_ARTICLE_BY_ID,
        error,
        { id },
      );
    }
  }
}
