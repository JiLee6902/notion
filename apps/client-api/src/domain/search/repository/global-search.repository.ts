import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Article,
  Glossary,
  Product,
  Profile,
  RepositoryData,
} from '@watch/database';
import { AppLoggerService } from '@watch/logger';
import {
  ArticleError,
  ErrorHandlerService,
  GlossaryError,
  ProductError,
  ProfileError,
  RepositoryError,
} from '@watch/error';
import { Repository } from 'typeorm';
import { Page } from '@watch/common';
import {
  GlossaryDto,
  ProductPageDto,
  SearchGlobalRequest,
  ProfilePublicDto,
  RepositoryGlobalSearchResponse,
  ArticleDto,
} from '../dto';

@Injectable()
export class GlobalSearchRepository {
  constructor(
    @InjectRepository(Glossary)
    private readonly glossaryRepository: Repository<Glossary>,
    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
    @InjectRepository(RepositoryData)
    private readonly repositoryDataRepository: Repository<RepositoryData>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @InjectRepository(Article)
    private readonly articleRepository: Repository<Article>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(GlobalSearchRepository.name);
    this.errorHandlerService.setContext(GlobalSearchRepository.name);
  }

  async searchProduct(query: SearchGlobalRequest): Promise<Page> {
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
                                          and ('${query.language}'::text is null or pt."language" = '${query.language}')
                                    )`;
          baseQuery += ` ${keywordCondition}`;
          countQuery += ` ${keywordCondition}`;
        }
      }

      // Convert sort_by from camelCase to snake_case if needed
      const sortByField =
        query.sort_by === 'createdAt'
          ? 'created_at'
          : query.sort_by === 'updatedAt'
            ? 'updated_at'
            : query.sort_by;

      baseQuery += ` ORDER BY p.${sortByField} ${query.sort_direction}`;
      baseQuery += ` LIMIT 10 OFFSET 0`;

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

  async searchProfile(query: SearchGlobalRequest): Promise<Page> {
    try {
      this.logger.log('Filtering products', { query });

      let baseQuery = `
          SELECT p.id,
                 p.active,
                 p.thumbnail_url AS thumbnailUrl,
                 p.created_at AS createdAt,
                 p.updated_at AS updatedAt,
                 COALESCE(translations.translations_json, '[]'::json) AS translations
          FROM profile p
                   LEFT JOIN LATERAL (
              SELECT json_agg(
                             json_build_object(
                                     'id', pt.id,
                                     'name', pt.name,
                                     'description', pt.description,
                                     'price', pt.price,
                                     'priceCurrency', pt.price_currency,
                                     'language', pt.language,
                                     'profileId', pt.profile_id,
                                     'active', pt.active
                             )
                     ) as translations_json
              FROM profile_translation pt
              WHERE pt.profile_id = p.id
                AND pt.active = true
                  ) translations ON true
          WHERE p.active = true
      `;

      let countQuery = `
          SELECT COUNT(*)
          FROM profile p
          WHERE p.active = true
      `;

      if (query.keyword) {
        const searchPattern = query.keyword
          .split(/\s+/)
          .map((term) => `${term}:*`)
          .join(' & ');

        const iLikePattern = `%${query.keyword}%`;

        const keywordCondition = `AND EXISTS(
                                        select 1
                                        from profile_translation pt
                                        where pt.profile_id = p.id
                                          and pt.active = true
                                          and (
                                              pt.search_vector @@ to_tsquery('simple', '${searchPattern}')
                                              OR
                                              pt.name ILIKE '${iLikePattern}'
                                            )
                                          and ('${query.language}'::text is null or pt."language" = '${query.language}')
                                    )`;
        baseQuery += ` ${keywordCondition}`;
        countQuery += ` ${keywordCondition}`;
      }

      // Convert sort_by from camelCase to snake_case if needed
      const sortByField =
        query.sort_by === 'createdAt'
          ? 'created_at'
          : query.sort_by === 'updatedAt'
            ? 'updated_at'
            : query.sort_by;

      baseQuery += ` ORDER BY p.${sortByField} ${query.sort_direction}`;
      baseQuery += ` LIMIT 10 OFFSET 0`;

      const [entities, totalResult] = await Promise.all([
        this.profileRepository.query(baseQuery),
        this.profileRepository.query(countQuery),
      ]);

      const total = parseInt(totalResult[0].count);

      const contents = new Array(entities.length);
      for (let i = 0; i < entities.length; i++) {
        contents[i] = ProfilePublicDto.fromRawEntity(entities[i]);
      }

      return await Page.map(contents, total, query);
    } catch (error) {
      this.errorHandlerService.handleError(
        ProfileError.ERROR_WHILE_FILTER_PROFILES,
        error,
        { query },
      );
    }
  }

  async searchGlossary(query: SearchGlobalRequest): Promise<Page> {
    try {
      this.logger.log('Search Global Glossary', { query });

      let baseQuery = '';
      if (query.customerId) {
        // Query khi có customerId - bao gồm CTE customer_glossary
        baseQuery = `
            SELECT g.id,
                   g.active,
                   g.created_at AS createdAt,
                   g.updated_at AS updatedAt,
                   COALESCE(bookmark.is_bookmarked, false) AS is_bookmarked,
                   COALESCE(translations.translations_json, '[]'::json) AS translations
            FROM glossary g
                LEFT JOIN LATERAL (
                    SELECT true as is_bookmarked
                    FROM customer_glossary cg
                    WHERE cg.glossary_id = g.id
                        AND cg.active = true
                        AND cg.customer_id = 'bb7273fa-48b0-4b0e-90df-395892a463fc'
                    LIMIT 1
            ) bookmark ON true
            LEFT JOIN LATERAL (
                SELECT json_agg(
                    json_build_object(
                        'id', gt.id,
                        'title', gt.title,
                        'description', gt.description,
                        'language', gt.language
                    )
                ) as translations_json
                FROM glossary_translation gt
                WHERE gt.glossary_id = g.id
                AND gt.active = true
            ) translations ON true
            WHERE g.active = true
        `;
      } else {
        // Query khi không có customerId - bỏ qua CTE customer_glossary
        baseQuery = `
            SELECT g.id,
                   g.active,
                   g.created_at AS createdAt,
                   g.updated_at AS updatedAt,
                   false AS is_bookmarked,
                   COALESCE(translations.translations_json, '[]'::json) AS translations
            FROM glossary g
                LEFT JOIN LATERAL (
                    SELECT json_agg(
                        json_build_object(
                        'id', gt.id,
                        'title', gt.title,
                        'description', gt.description,
                        'language', gt.language
                        )
                    ) as translations_json
                    FROM glossary_translation gt
                    WHERE gt.glossary_id = g.id
                        AND gt.active = true
                ) translations ON true
            WHERE g.active = true
        `;
      }

      let countQuery = `
            SELECT COUNT(*)
            FROM glossary g
              LEFT JOIN LATERAL (
                  SELECT json_agg(
                      json_build_object(
                          'id', gt.id,
                          'title', gt.title,
                          'description', gt.description,
                          'language', gt.language
                      )
                  ) as translations_json
                  FROM glossary_translation gt
                  WHERE gt.glossary_id = g.id
                    AND gt.active = true
              ) translations ON true
            WHERE g.active = true
        `;

      if (query.keyword) {
        const searchPattern = query.keyword
          .split(/\s+/)
          .map((term) => `${term}:*`)
          .join(' & ');
        const iLikePattern = `%${query.keyword}%`;
        const keywordCondition = `AND EXISTS(
                                        select 1
                                        from glossary_translation gt
                                        where gt.glossary_id = g.id
                                          and gt.active = true
                                          and (
                                              gt.search_vector @@ to_tsquery('simple', '${searchPattern}')
                                              OR
                                              gt.title ILIKE '${iLikePattern}'
                                            )
                                          and ('${query.language}'::text is null or gt."language" = '${query.language}')
                                    )`;
        baseQuery += ` ${keywordCondition}`;
        countQuery += ` ${keywordCondition}`;
      }

      // Convert sort_by from camelCase to snake_case if needed
      const sortByField =
        query.sort_by === 'createdAt'
          ? 'created_at'
          : query.sort_by === 'updatedAt'
            ? 'updated_at'
            : query.sort_by;

      baseQuery += ` ORDER BY g.${sortByField} ${query.sort_direction}`;
      baseQuery += ` LIMIT 10 OFFSET 0`;

      const [entities, totalResult] = await Promise.all([
        this.glossaryRepository.query(baseQuery),
        this.glossaryRepository.query(countQuery),
      ]);

      const total = parseInt(totalResult[0].count);

      const contents = new Array(entities.length);
      for (let i = 0; i < entities.length; i++) {
        contents[i] = GlossaryDto.fromRawEntity(entities[i]);
      }

      return await Page.map(contents, total, query);
    } catch (error) {
      this.errorHandlerService.handleError(
        GlossaryError.ERROR_WHILE_FILTER_GLOSSARYS,
        error,
        { query },
      );
    }
  }

  async searchRepository(query: SearchGlobalRequest): Promise<Page> {
    try {
      this.logger.log('Filtering repositories', { query });

      let baseQuery = `
          WITH translation AS (SELECT rt.id,
                                      rt.title,
                                      rt.language,
                                      rt.search_vector,
                                      rt.repository_id,
                                      rt.active
                               FROM repository_translation rt
                               WHERE rt.active = true)
          SELECT r.id,
                 r.active,
                 r.created_at AS createdAt,
                 r.updated_at AS updatedAt,
                 r.url_thumbnail AS urlThumbnail,
                 COALESCE(translations.translations_json, '[]'::json) AS translations
          FROM repository r
            LEFT JOIN LATERAL (
                SELECT json_agg(
                     json_build_object(
                       'id', rt.id,
                       'title', rt.title,
                       'language', rt.language,
                       'active', rt.active
                     )
                 ) as translations_json
                FROM repository_translation rt
                WHERE rt.repository_id = r.id
                AND rt.active = true
            ) translations ON true
          WHERE r.active = true
      `;

      let countQuery = `
          SELECT COUNT(*)
          FROM repository r
            LEFT JOIN LATERAL (
                SELECT json_agg(
                    json_build_object(
                        'id', rt.id,
                        'title', rt.title,
                        'language', rt.language,
                        'active', rt.active
                    )
                ) as translations_json
                FROM repository_translation rt
                WHERE rt.repository_id = r.id
                    AND rt.active = true
            ) translations ON true
          WHERE r.active = true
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
                                        from repository_translation rt
                                        where rt.repository_id = r.id
                                          and rt.active = true
                                          and (
                                              rt.search_vector @@ to_tsquery('simple', '${searchPattern}')
                                              OR
                                              rt.title ILIKE '${iLikePattern}'
                                            )
                                          and ('${query.language}'::text is null or rt."language" = '${query.language}')
                                    )`;
          baseQuery += ` ${keywordCondition}`;
          countQuery += ` ${keywordCondition}`;
        }
      }

      // Convert sort_by from camelCase to snake_case if needed
      const sortByField =
        query.sort_by === 'createdAt'
          ? 'created_at'
          : query.sort_by === 'updatedAt'
            ? 'updated_at'
            : query.sort_by;

      baseQuery += ` ORDER BY r.${sortByField} ${query.sort_direction}`;
      baseQuery += ` LIMIT 10 OFFSET 0`;

      const [entities, totalResult] = await Promise.all([
        this.repositoryDataRepository.query(baseQuery),
        this.repositoryDataRepository.query(countQuery),
      ]);

      const total = parseInt(totalResult[0].count);

      const contents = new Array(entities.length);
      for (let i = 0; i < entities.length; i++) {
        contents[i] = RepositoryGlobalSearchResponse.fromEntity(entities[i]);
      }

      return await Page.map(contents, total, query);
    } catch (error) {
      this.errorHandlerService.handleError(
        RepositoryError.ERROR_WHILE_FILTER_REPOSITORIES,
        error,
        { query },
      );
    }
  }

  async searchArticle(query: SearchGlobalRequest): Promise<Page> {
    try {
      this.logger.log('Filtering articles', { query });

      let baseQuery = `
                  SELECT 
                    a.id,
                    a.active,
                    a.created_at AS createdAt,
                    a.updated_at AS updatedAt,
                    a.url_thumbnail AS urlThumbnail,
                    COALESCE(translations.translations_json, '[]'::json) AS translations,
                    COALESCE(tags.tags_json, '[]'::json) AS tags,
                    author.author_json AS author,
                    category.category_json AS category
                  FROM article a
                    LEFT JOIN LATERAL (
                        SELECT json_agg(
                            json_build_object(
                                'id', at.id,
                                'title', at.title,
                                'slug', at.slug,
                                'language', at.language,
                                'description', at.description
                            )
                        ) as translations_json
                        FROM article_translation at
                        WHERE at.article_id = a.id
                            AND at.active = true
                    ) translations ON true
                    LEFT JOIN LATERAL (
                        SELECT json_agg(
                                json_build_object(
                                'id', t.id,
                                'name', t.name
                                )
                            ) as tags_json
                        FROM tag t
                        WHERE t.article_id = a.id
                    ) tags ON true
                    LEFT JOIN LATERAL (
                        SELECT json_build_object(
                            'id', aa.id,
                            'translations', COALESCE(author_translations.translations_json, '[]'::json)
                        ) as author_json
                        FROM author_article aa
                          LEFT JOIN LATERAL (
                              SELECT json_agg(
                                      json_build_object(
                                          'id', aat.id,
                                          'name', aat.name,
                                          'language', aat.language
                                      )
                                  ) as translations_json
                              FROM author_article_translation aat
                              WHERE aat.author_article_id = aa.id
                              AND aat.active = true
                          ) author_translations ON true
                        WHERE aa.id = a.author_article_id
                        AND aa.active = true
                        LIMIT 1
                    ) author ON true
                    LEFT JOIN LATERAL (
                        SELECT json_build_object(
                                'id', ca.id,
                                'translations', COALESCE(category_translations.translations_json, '[]'::json)
                            ) as category_json
                        FROM category_article ca
                            LEFT JOIN LATERAL (
                                SELECT json_agg(
                                        json_build_object(
                                            'id', cat.id,
                                            'name', cat.name,
                                            'language', cat.language
                                        )
                                    ) as translations_json
                                FROM category_article_translation cat
                                WHERE cat.category_article_id = ca.id
                                    AND cat.active = true
                            ) category_translations ON true
                        WHERE ca.id = a.category_article_id
                        AND ca.active = true
                        LIMIT 1
                    ) category ON true
                  WHERE a.active = true
      `;

      let countQuery = `
          SELECT COUNT(*)
          FROM article a
          WHERE a.active = true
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
                                        from article_translation at
                                        where at.article_id = a.id
                                          and at.active = true
                                          and (
                                              at.search_vector @@ to_tsquery('simple', '${searchPattern}')
                                              OR
                                              at.title ILIKE '${iLikePattern}'
                                            )
                                          and ('${query.language}'::text is null or at."language" = '${query.language}')
                                    )`;
          baseQuery += ` ${keywordCondition}`;
          countQuery += ` ${keywordCondition}`;
        }
      }

      // Convert sort_by from camelCase to snake_case if needed
      const sortByField =
        query.sort_by === 'createdAt'
          ? 'created_at'
          : query.sort_by === 'updatedAt'
            ? 'updated_at'
            : query.sort_by;

      baseQuery += ` ORDER BY a.${sortByField} ${query.sort_direction}`;
      baseQuery += ` LIMIT 10 OFFSET 0`;

      const [entities, totalResult] = await Promise.all([
        this.articleRepository.query(baseQuery),
        this.articleRepository.query(countQuery),
      ]);

      const total = parseInt(totalResult[0].count);

      const contents = new Array(entities.length);
      for (let i = 0; i < entities.length; i++) {
        contents[i] = ArticleDto.fromRawEntity(entities[i]);
      }

      return await Page.map(contents, total, query);
    } catch (error) {
      this.errorHandlerService.handleError(
        ArticleError.ERROR_WHILE_FILTER_ARTICLES,
        error,
        { query },
      );
    }
  }
}
