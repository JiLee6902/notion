import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Page, Pagination } from '@watch/common';
import { Tag } from '@watch/database';
import { ErrorHandlerService, TagError } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { Repository } from 'typeorm';
import { FilterTagRequest, TagMapper } from '../dto';

@Injectable()
export class TagRepository {
  constructor(
    @InjectRepository(Tag)
    private readonly tagRepo: Repository<Tag>,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly logger: AppLoggerService,
  ) {
    this.errorHandlerService.setContext(TagRepository.name);
    this.logger.setContext(TagRepository.name);
    this.logger.log(`${TagRepository.name} initialized`);
  }

  async filter(query: FilterTagRequest) {
    try {
      const qb = this.tagRepo.createQueryBuilder('tag');
      if (query.name)
        qb.andWhere('tag.name ILIKE :name', { name: `%${query.name}%` });
      const page = query.page || 1;
      const limit = query.limit || 20;
      qb.skip((page - 1) * limit).take(limit);
      const [data, total] = await qb.getManyAndCount();
      const dataResposne = TagMapper.toListDto(data);
      return new Page(dataResposne, Pagination.map(total, page, limit));
    } catch (error) {
      throw this.errorHandlerService.handleError(
        TagError.ERROR_WHILE_FILTER_TAGS,
        error,
        { query },
      );
    }
  }
}
