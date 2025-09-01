import { Injectable, NotFoundException } from '@nestjs/common';
import { Page } from '@watch/common';

import { InjectRepository } from '@nestjs/typeorm';
import { In, QueryRunner, Repository, UpdateResult } from 'typeorm';
import { Product } from '@watch/database';
import { AppLoggerService } from '@watch/logger';
import { ProductError } from '@watch/error/message/product-error.message';
import { FilterProductRequest, ProductPageDto } from '../dto';
import { ErrorHandlerService } from '@watch/error';

@Injectable()
export class ProductRepository {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(ProductRepository.name);
    this.logger.setContext(ProductRepository.name);
    this.logger.log(`${ProductRepository.name} initialized`);
  }

  async findProductById(
    id: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<Product | null> {
    try {
      this.logger.log('Finding product by id', { id });
      let product: Product | null = null;

      if (queryRunner) {
        product = await queryRunner.manager.findOne(Product, {
          where: { id },
          relations: ['translations', 'article'],
        });
      } else {
        product = await this.productRepository
          .createQueryBuilder('product')
          .leftJoinAndSelect('product.translations', 'productTranslation')
          .leftJoinAndSelect('product.article', 'article')
          .where('product.id = :id', { id })
          .getOne();
      }
      return product;
    } catch (error) {
      this.errorHandlerService.handleError(
        ProductError.ERROR_WHILE_FIND_PRODUCT_BY_ID,
        error,
        { id },
      );
    }
  }

  async filter(query: FilterProductRequest): Promise<Page> {
    try {
      this.logger.log('Filtering products', { query });

      let baseQuery = `
          SELECT p.id,
                 p.active,
                 p.created_at AS createdAt,
                 p.updated_at AS updatedAt,
                 p.is_picked AS isPicked,
                 p.product_image_urls AS productImageUrls,
                 p.category AS category,
                 COALESCE(translations.translations_json, '[]'::json) AS translations
          FROM product p
                   LEFT JOIN LATERAL (
              SELECT json_agg(
                             json_build_object(
                                     'id', pt.id,
                                     'name', pt.name,
                                     'language', pt.language,
                                     'aboutThisPiece', pt.about_this_piece,
                                     'price', pt.price,
                                     'priceCurrency', pt.price_currency
                             )
                     ) as translations_json
              FROM product_translation pt
              WHERE pt.product_id = p.id
                AND pt.active = true
                  ) translations ON true
          WHERE p.active = true
      `;

      let countQuery = `
          SELECT COUNT(*)
          FROM product p
          WHERE p.active = true
      `;

      if (query.keyword) {
        const searchPattern = query.keyword
          .split(/\s+/)
          .map((term) => `${term}:*`)
          .join(' & ');

        const iLikePattern = `%${query.keyword}%`;

        if (searchPattern) {
          const keywordCondition = `AND EXISTS(
                                        select 1
                                        from product_translation pt
                                        where pt.product_id = p.id
                                          and pt.active = true
                                          and (
                                              pt.search_vector @@ to_tsquery('simple', '${searchPattern}')
                                              OR
                                              pt.name ILIKE '${iLikePattern}'
                                            )
                                    )`;
          baseQuery += ` ${keywordCondition}`;
          countQuery += ` ${keywordCondition}`;
        }
      }

      if (query.category) {
        const categoryCondition = `AND p.category = '${query.category}'`;
        baseQuery += ` ${categoryCondition}`;
        countQuery += ` ${categoryCondition}`;
      }

      if (query.isPicked !== undefined) {
        const isPickedCondition = `AND p.is_picked = ${query.isPicked}`;
        baseQuery += ` ${isPickedCondition}`;
        countQuery += ` ${isPickedCondition}`;
      }

      // Convert sort_by from camelCase to snake_case if needed
      const sortByField =
        query.sort_by === 'createdAt'
          ? 'created_at'
          : query.sort_by === 'updatedAt'
            ? 'updated_at'
            : query.sort_by;

      baseQuery += ` ORDER BY p.${sortByField} ${query.sort_direction}`;
      baseQuery += ` LIMIT ${query.limit} OFFSET ${(query.page - 1) * query.limit}`;

      const [entities, totalResult] = await Promise.all([
        this.productRepository.query(baseQuery),
        this.productRepository.query(countQuery),
      ]);

      const total = parseInt(totalResult[0].count);

      const contents = new Array(entities.length);
      for (let i = 0; i < entities.length; i++) {
        contents[i] = ProductPageDto.fromEntity(entities[i]);
      }

      return await Page.map(contents, total, query);
    } catch (error) {
      this.errorHandlerService.handleError(
        ProductError.ERROR_WHILE_FILTER_PRODUCTS,
        error,
        { query },
      );
    }
  }
}
