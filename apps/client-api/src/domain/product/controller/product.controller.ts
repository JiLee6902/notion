import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import {
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { DtoResponse, Page, PageResponse } from '@watch/common';

import {
  FilterProductRequest,
  FilterProductType,
  ProductDto,
  ProductPageDto,
  ProductTranslationDto,
  ProductTranslationPageDto,
} from '../dto';
import { ProductService } from '../service';
import { AppLoggerService } from '@watch/logger';
import { ProductError } from '@watch/error/message/product-error.message';
import { ErrorHandlerService } from '@watch/error';

@ApiTags('Product API')
@Controller('/api/public/v1/products')
@ApiExtraModels(ProductTranslationDto)
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(ProductController.name);
    this.logger.setContext(ProductController.name);
    logger.log(`${ProductController.name} initialized`);
  }

  @ApiOperation({
    summary: 'Get detail product',
    description: 'Get product by ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Product found successfully',
    type: ProductDto,
  })
  @Get(':id')
  async getProductById(
    @Param('id') id: string,
  ): Promise<DtoResponse<ProductDto>> {
    this.logger.log('Get product by ID', { id });
    try {
      const product = await this.productService.getProductById(id);
      this.logger.log(`Product found successfully`, { product });
      return DtoResponse.ok<ProductDto>(product);
    } catch (error) {
      this.errorHandlerService.handleError(
        ProductError.ERROR_WHILE_FIND_PRODUCT_BY_ID,
        error,
        { id },
      );
    }
  }

  @ApiOperation({
    summary: 'Get all products',
    description: 'Get all products with filtering options',
  })
  @ApiResponse({
    status: 200,
    description: 'Products found successfully',
    type: ProductDto,
  })
  @Get()
  @ApiExtraModels(ProductTranslationPageDto)
  async filterProducts(
    @Query() query: FilterProductRequest,
  ): Promise<PageResponse<ProductPageDto>> {
    try {
      this.logger.log(`Filter products with ${query.filterType} type`, {
        query,
      });
      let products: Page;
      switch (query.filterType) {
        case FilterProductType.ALL:
          this.logger.log('Filtering all products');
          products = await this.productService.filterAll(query);
          break;

        case FilterProductType.NEW:
          this.logger.log('Filtering new products');
          products = await this.productService.filterNew(query);
          break;

        case FilterProductType.PICKED:
          this.logger.log('Filtering picked products');
          query.isPicked = true;
          products = await this.productService.filterPicked(query);
          break;

        default:
          throw new BadRequestException(
            ProductError.INVALID_PRODUCT_FILTER_TYPE,
          );
      }

      this.logger.log(
        `Products filtered with ${query.filterType} type successfully`,
        { products },
      );
      return PageResponse.ok<ProductPageDto>(
        products.pagination,
        products.contents,
      );
    } catch (error) {
      this.errorHandlerService.handleError(
        ProductError.ERROR_WHILE_FILTER_PRODUCTS,
        error,
        { query },
      );
    }
  }
}
