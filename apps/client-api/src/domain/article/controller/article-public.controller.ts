import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { DtoResponse, PageResponse } from '@watch/common';
import { CurrentCustomerId } from '@watch/common/decorators/customer.decorater';
import { ErrorHandlerService } from '@watch/error';
import { ArticleError } from '@watch/error/message/article-error.message';
import { JwtAuthGuard } from '../../auth';
import { ArticleFilterRequest, ArticleResponseDto } from '../dto/article.dto';
import { ArticleService } from '../service/article.service';

@ApiTags('Article API - Public')
@ApiExtraModels(ArticleFilterRequest)
@Controller('/api/public/v1/articles')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('access-token')
export class ArticlePublicController {
  constructor(
    private readonly articleService: ArticleService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all articles (Public)' })
  @ApiResponse({ status: 200, description: 'List of articles' })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Số lượng mỗi trang',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Trang hiện tại',
  })
  @ApiQuery({
    name: 'categoryIds',
    required: false,
    type: [String],
    description: 'Lọc theo nhiều category',
  })
  @ApiQuery({
    name: 'tags',
    required: false,
    type: [String],
    description: 'Lọc theo nhiều tag',
  })
  @ApiQuery({
    name: 'keyword',
    required: false,
    type: String,
    description: 'Tìm kiếm theo từ khóa',
  })
  async getAll(
    @Query() dto: ArticleFilterRequest,
    @CurrentCustomerId() customerId: string,
  ): Promise<PageResponse<ArticleResponseDto>> {
    try {
      const page = await this.articleService.getAll(dto, customerId);
      return PageResponse.ok(page.pagination, page.contents);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ArticleError.ERROR_WHILE_FIND_ARTICLES,
        error,
      );
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get article by id (Public)' })
  @ApiResponse({ status: 200, description: 'Article detail' })
  async getById(
    @Param('id') id: string,
    @CurrentCustomerId() customerId: string,
  ): Promise<DtoResponse<ArticleResponseDto>> {
    try {
      const data = await this.articleService.getById(id, customerId);
      return DtoResponse.ok(data);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ArticleError.ERROR_WHILE_FIND_ARTICLE_BY_ID,
        error,
        { id },
      );
    }
  }
}
