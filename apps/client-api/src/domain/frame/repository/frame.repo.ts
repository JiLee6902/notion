import { Injectable } from '@nestjs/common';
import { Page } from '@watch/common';

import { InjectRepository } from '@nestjs/typeorm';
import { QueryRunner, Repository } from 'typeorm';
import { Frame } from '@watch/database';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService } from '@watch/error';
import { FrameError } from '@watch/error/message/frame-error.message';
import { FilterFrameRequest, FramePageDto } from '../dto';

@Injectable()
export class FrameRepository {
  constructor(
    @InjectRepository(Frame)
    private readonly frameRepository: Repository<Frame>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(FrameRepository.name);
    this.logger.setContext(FrameRepository.name);
    this.logger.log(`${FrameRepository.name} initialized`);
  }

  async findFrameById(
    id: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<Frame | null> {
    try {
      this.logger.log('Finding frame by id', { id });
      let frame: Frame | null = null;

      if (queryRunner) {
        frame = await queryRunner.manager.findOne(Frame, {
          where: { id },
          relations: ['translations'],
        });
      } else {
        frame = await this.frameRepository
          .createQueryBuilder('frame')
          .leftJoinAndSelect('frame.translations', 'frameTranslation')
          .where('frame.id = :id', { id })
          .getOne();
      }
      return frame;
    } catch (error) {
      this.errorHandlerService.handleError(
        FrameError.ERROR_WHILE_FIND_FRAME_BY_ID,
        error,
        { id },
      );
    }
  }

  async findLatestFrame(): Promise<Frame | null> {
    try {
      this.logger.log('Finding latest frame');

      return await this.frameRepository
        .createQueryBuilder('frame')
        .leftJoinAndSelect('frame.translations', 'frameTranslation')
        .where('frame.active = :active', { active: true })
        .orderBy('frame.created_at', 'DESC')
        .getOne();
    } catch (error) {
      this.errorHandlerService.handleError(
        FrameError.ERROR_WHILE_FIND_FRAME_BY_ID,
        error,
      );
    }
  }

  async filter(query: FilterFrameRequest): Promise<Page> {
    try {
      this.logger.log('Filtering frames', { query });

      let baseQuery = `
          WITH translation AS (SELECT ft.id,
                                      ft.name,
                                      ft.description,
                                      ft.frame_id,
                                      ft.price,
                                      ft.price_currency,
                                      ft.language,
                                      ft.active,
                                      ft.created_at,
                                      ft.updated_at
                               FROM frame_translation ft
                               WHERE ft.active = true)
          SELECT f.id,
                 f.active,
                 f.created_at,
                 f.updated_at,
                 f.frame_image_urls,
                 f.unit_price,
                 COALESCE(
                         json_agg(
                                 json_build_object(
                                         'id', ft.id,
                                         'name', ft.name,
                                         'language', ft.language,
                                         'description', ft.description,
                                         'price', ft.price,
                                         'priceCurrency', ft.price_currency
                                 )
                         ) FILTER (WHERE ft.id IS NOT NULL),
                         '[]'::json
                 ) AS translations
          FROM frame f
                   LEFT JOIN translation ft ON f.id = ft.frame_id
          WHERE f.active = true
      `;

      let countQuery = `
          SELECT COUNT(*)
          FROM frame f
          WHERE f.active = true
      `;

      const params: any[] = [];
      const countParams: any[] = [];
      let paramIndex = 1;

      if (query.keyword) {
        const searchPattern = query.keyword
          .split(/\s+/)
          .map((term) => `${term}:*`)
          .join(' & ');

        if (searchPattern) {
          const keywordCondition = `AND ft.name ILIKE $${paramIndex}`;
          baseQuery += ` ${keywordCondition}`;
          countQuery += ` ${keywordCondition}`;
          params.push(`%${query.keyword}%`);
          countParams.push(`%${query.keyword}%`);
          paramIndex++;
        }
      }

      // Group by frame ID to ensure unique frames
      baseQuery += ` GROUP BY f.id`;

      // Convert sort_by from camelCase to snake_case if needed
      const sortByField =
        query.sort_by === 'createdAt'
          ? 'created_at'
          : query.sort_by === 'updatedAt'
            ? 'updated_at'
            : query.sort_by;

      baseQuery += ` ORDER BY f.${sortByField} ${query.sort_direction}`;
      baseQuery += ` LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      params.push(query.limit, (query.page - 1) * query.limit);

      const [entities, totalResult] = await Promise.all([
        this.frameRepository.query(baseQuery, params),
        this.frameRepository.query(countQuery, countParams),
      ]);

      const total = parseInt(totalResult[0].count);

      const contents = new Array(entities.length);
      for (let i = 0; i < entities.length; i++) {
        contents[i] = FramePageDto.fromEntity(entities[i]);
      }

      return await Page.map(contents, total, query);
    } catch (error) {
      this.errorHandlerService.handleError(
        FrameError.ERROR_WHILE_FILTER_FRAMES,
        error,
        { query },
      );
    }
  }
}
