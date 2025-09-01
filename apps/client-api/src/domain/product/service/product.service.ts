import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { ProductRepository } from '../repository';
import { AppLoggerService } from '@watch/logger';
import { ProductError } from '@watch/error/message/product-error.message';
import { FilterProductRequest, ProductDto } from '../dto';
import { ErrorHandlerService } from '@watch/error';

@Injectable()
export class ProductService {
  constructor(
    private productRepository: ProductRepository,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(ProductService.name);
    this.logger.setContext(ProductService.name);
    this.logger.log(`${ProductService.name} initialized`);
  }

  async getProductById(id: string): Promise<ProductDto> {
    try {
      this.logger.log('Getting product by ID', { id });
      const product = await this.productRepository.findProductById(id);
      if (!product) {
        throw new NotFoundException(ProductError.PRODUCT_NOT_FOUND);
      }
      return ProductDto.fromEntity(product);
    } catch (error) {
      this.errorHandlerService.handleError(
        ProductError.ERROR_WHILE_FIND_PRODUCT_BY_ID,
        error,
        { id },
      );
    }
  }

  async filterAll(query: FilterProductRequest) {
    try {
      this.logger.log('Filtering products', { query });
      return await this.productRepository.filter(query);
    } catch (error) {
      this.errorHandlerService.handleError(
        ProductError.ERROR_WHILE_FILTER_PRODUCTS,
        error,
        { query },
      );
    }
  }

  async filterPicked(query: FilterProductRequest) {
    try {
      this.logger.log('Filtering picked products', { query });
      return await this.productRepository.filter(query);
    } catch (error) {
      this.errorHandlerService.handleError(
        ProductError.ERROR_WHILE_FILTER_PICKED_PRODUCTS,
        error,
        { query },
      );
    }
  }

  async filterNew(query: FilterProductRequest) {
    try {
      this.logger.log('Filtering new products', { query });
      return await this.productRepository.filter(query);
    } catch (error) {
      this.errorHandlerService.handleError(
        ProductError.ERROR_WHILE_FILTER_NEW_PRODUCTS,
        error,
        { query },
      );
    }
  }
}
