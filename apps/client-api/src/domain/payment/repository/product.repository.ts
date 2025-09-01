import { Injectable } from '@nestjs/common';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { Product } from '@watch/database';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService } from '@watch/error';
import { ProductError } from '@watch/error';

@Injectable()
export class ProductRepository {
  private readonly productRepository: Repository<Product>;

  constructor(
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.productRepository = this.dataSource.getRepository(Product);
    this.logger.setContext(ProductRepository.name);
    this.errorHandlerService.setContext(ProductRepository.name);
  }

  /**
   * Find product by ID with translations
   * @param productId The product ID
   * @param queryRunner Optional query runner for transaction
   * @returns The product entity with translations
   */
  async findById(
    productId: string,
    queryRunner?: QueryRunner,
  ): Promise<Product | null> {
    this.logger.log('Finding product by ID', { productId });

    try {
      let product: Product | null;

      if (queryRunner) {
        product = await queryRunner.manager.findOne(Product, {
          where: { id: productId },
          relations: ['translations'],
        });
      } else {
        product = await this.productRepository.findOne({
          where: { id: productId },
          relations: ['translations'],
        });
      }

      if (!product) {
        this.logger.log('Product not found', { productId });
        return null;
      }

      return product;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ProductError.ERROR_WHILE_FIND_PRODUCT_BY_ID,
        error,
        { productId },
      );
    }
  }

  /**
   * Find all products by array of item IDs
   * @param itemIds Array of product IDs from cart items
   * @param queryRunner Optional query runner for transaction
   * @returns Array of product entities with translations
   */
  async findAllByItemIds(
    itemIds: string[],
    queryRunner?: QueryRunner,
  ): Promise<Product[]> {
    this.logger.log('Finding products by item IDs', { itemIds });

    if (!itemIds || itemIds.length === 0) {
      return [];
    }

    try {
      // Remove duplicates from itemIds
      const uniqueIds = [...new Set(itemIds)];
      let products: Product[];

      if (queryRunner) {
        products = await queryRunner.manager
          .createQueryBuilder(Product, 'product')
          .leftJoinAndSelect('product.translations', 'translations')
          .where('product.id IN (:...itemIds)', { itemIds: uniqueIds })
          .andWhere('product.active = :active', { active: true })
          .getMany();
      } else {
        products = await this.productRepository
          .createQueryBuilder('product')
          .leftJoinAndSelect('product.translations', 'translations')
          .where('product.id IN (:...itemIds)', { itemIds: uniqueIds })
          .andWhere('product.active = :active', { active: true })
          .getMany();
      }

      this.logger.log('Products found', { count: products.length });
      return products;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ProductError.ERROR_WHILE_FIND_PRODUCTS_BY_ITEM_IDS,
        error,
        { itemIds },
      );
    }
  }

  // /**
  //  * Find all products by item IDs with detailed information for cart processing
  //  * @param itemIds Array of product IDs from cart items
  //  * @param queryRunner Optional query runner for transaction
  //  * @returns Array of products with full details including dimensions and category
  //  */
  // async findAllByItemIdsWithDetails(
  //   itemIds: string[],
  //   queryRunner?: QueryRunner,
  // ): Promise<Product[]> {
  //   this.logger.log('Finding products with details by item IDs', { itemIds });
  //
  //   if (!itemIds || itemIds.length === 0) {
  //     return [];
  //   }
  //
  //   try {
  //     // Remove duplicates from itemIds
  //     const uniqueIds = [...new Set(itemIds)];
  //     let products: Product[];
  //
  //     if (queryRunner) {
  //       products = await queryRunner.manager
  //       .createQueryBuilder(Product, 'product')
  //       .leftJoinAndSelect('product.translations', 'translations')
  //       .leftJoinAndSelect('product.article', 'article')
  //       .where('product.id IN (:...itemIds)', { itemIds: uniqueIds })
  //       .andWhere('product.active = :active', { active: true })
  //       .getMany();
  //     } else {
  //       products = await this.productRepository
  //       .createQueryBuilder('product')
  //       .leftJoinAndSelect('product.translations', 'translations')
  //       .leftJoinAndSelect('product.article', 'article')
  //       .where('product.id IN (:...itemIds)', { itemIds: uniqueIds })
  //       .andWhere('product.active = :active', { active: true })
  //       .getMany();
  //     }
  //
  //     this.logger.log('Products with details found', { count: products.length });
  //     return products;
  //   } catch (error) {
  //     throw this.errorHandlerService.handleError(
  //       ProductError.ERROR_WHILE_FIND_PRODUCTS_WITH_DETAILS,
  //       error,
  //       { itemIds },
  //     );
  //   }
  // }

  // /**
  //  * Check if all products exist and are active
  //  * @param itemIds Array of product IDs to validate
  //  * @param queryRunner Optional query runner for transaction
  //  * @returns Object containing validation results
  //  */
  // async validateItemIds(
  //   itemIds: string[],
  //   queryRunner?: QueryRunner,
  // ): Promise<{
  //   validIds: string[];
  //   invalidIds: string[];
  //   inactiveIds: string[];
  // }> {
  //   this.logger.log('Validating item IDs', { itemIds });
  //
  //   if (!itemIds || itemIds.length === 0) {
  //     return {
  //       validIds: [],
  //       invalidIds: [],
  //       inactiveIds: [],
  //     };
  //   }
  //
  //   try {
  //     const uniqueIds = [...new Set(itemIds)];
  //     let existingProducts: Product[];
  //
  //     // Find all products that exist
  //     if (queryRunner) {
  //       existingProducts = await queryRunner.manager
  //       .createQueryBuilder(Product, 'product')
  //       .select(['product.id', 'product.active'])
  //       .where('product.id IN (:...itemIds)', { itemIds: uniqueIds })
  //       .getMany();
  //     } else {
  //       existingProducts = await this.productRepository
  //       .createQueryBuilder('product')
  //       .select(['product.id', 'product.active'])
  //       .where('product.id IN (:...itemIds)', { itemIds: uniqueIds })
  //       .getMany();
  //     }
  //
  //     const existingIds = existingProducts.map(p => p.id);
  //     const activeIds = existingProducts.filter(p => p.active).map(p => p.id);
  //     const inactiveIds = existingProducts.filter(p => !p.active).map(p => p.id);
  //     const invalidIds = uniqueIds.filter(id => !existingIds.includes(id));
  //
  //     const result = {
  //       validIds: activeIds,
  //       invalidIds,
  //       inactiveIds,
  //     };
  //
  //     this.logger.log('Item IDs validation completed', result);
  //     return result;
  //   } catch (error) {
  //     throw this.errorHandlerService.handleError(
  //       ProductError.ERROR_WHILE_VALIDATE_ITEM_IDS,
  //       error,
  //       { itemIds },
  //     );
  //   }
  // }
}
