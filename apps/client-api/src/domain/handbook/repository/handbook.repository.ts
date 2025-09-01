import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Handbook } from '@watch/database';
import { QueryRunner, Repository } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, HandbookError } from '@watch/error';
import { FilterHandbookRequest } from '../dto';

@Injectable()
export class HandbookRepository {
  constructor(
    @InjectRepository(Handbook)
    private readonly handbookRepository: Repository<Handbook>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(HandbookRepository.name);
    this.logger.setContext(HandbookRepository.name);
    this.logger.log(`${HandbookRepository.name} initialized`);
  }

  async findHandbookById(
    id: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<Handbook | null> {
    try {
      this.logger.log('Finding handbook by id', { id });
      let handbook: Handbook | null;

      if (queryRunner) {
        handbook = await queryRunner.manager.findOne(Handbook, {
          where: { id },
          relations: ['translations'],
        });
      } else {
        handbook = await this.handbookRepository
          .createQueryBuilder('handbook')
          .leftJoinAndSelect('handbook.translations', 'translation')
          .where('handbook.id = :id', { id })
          .getOne();
      }
      return handbook;
    } catch (error) {
      this.errorHandlerService.handleError(
        HandbookError.ERROR_WHILE_FIND_HANDBOOK_BY_ID,
        error,
        { id },
      );
    }
  }

  async filter(query: FilterHandbookRequest): Promise<[Handbook[], number]> {
    try {
      this.logger.log('Filtering handbooks', { query });
      const queryBuilder =
        this.handbookRepository.createQueryBuilder('handbook');

      // Left join with translations to ensure they are loaded
      queryBuilder.leftJoinAndSelect('handbook.translations', 'translations');

      if (query.keyword) {
        const searchPattern = query.keyword
          .split(/\s+/)
          .map((term) => `${term}:*`)
          .join(' & ');

        if (searchPattern) {
          queryBuilder.where(
            "handbook.search_vector @@ to_tsquery('simple', :searchPattern)",
            { searchPattern },
          );
        }
      }

      queryBuilder
        .orderBy(`handbook.${query.sort_by}`, query.sort_direction)
        .skip((query.page - 1) * query.limit)
        .take(query.limit);

      return await queryBuilder.getManyAndCount();
    } catch (error) {
      this.errorHandlerService.handleError(
        HandbookError.ERROR_WHILE_FILTER_HANDBOOKS,
        error,
        { query },
      );
    }
  }

  async getPickedHandbook(): Promise<Handbook | null> {
    try {
      this.logger.log('Getting picked handbook');
      return await this.handbookRepository
        .createQueryBuilder('handbook')
        .leftJoinAndSelect('handbook.translations', 'translation')
        .where('handbook.active = :active', { active: true })
        .andWhere('handbook.isPicked = :isPicked', { isPicked: true })
        .orderBy('handbook.createdAt', 'DESC')
        .getOne();
    } catch (error) {
      this.errorHandlerService.handleError(
        HandbookError.ERROR_WHILE_GET_PICKED_HANDBOOK,
        error,
      );
    }
  }
}
