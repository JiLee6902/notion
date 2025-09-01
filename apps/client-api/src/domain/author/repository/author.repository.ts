import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Author } from '@watch/database';
import { Repository } from 'typeorm';
import { FilterAuthorQueryRequest } from '../dto';

@Injectable()
export class ContributorRepository {
  constructor(
    @InjectRepository(Author)
    private readonly contributorRepository: Repository<Author>,
  ) {}

  async findAll(filter: FilterAuthorQueryRequest) {
    const { limit, page, sort_by, sort_direction, language, keyword } = filter;

    const query = this.contributorRepository
      .createQueryBuilder('author')
      .leftJoinAndSelect('author.customer', 'customer')
      .leftJoinAndSelect('author.authorArticleTranslations', 'trans')
      .where('1=1');

    if (language) {
      query.andWhere('trans.language = :language', { language });
    }

    if (keyword) {
      query.andWhere('trans.name ILIKE :keyword', {
        keyword: `%${keyword}%`,
      });
    }

    query
      .orderBy(`author.${sort_by}`, sort_direction)
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await query.getManyAndCount();

    return { data, total };
  }

  async findById(id: string): Promise<Author | null> {
    return this.contributorRepository.findOne({
      where: {
        id,
      },
      relations: { authorArticleTranslations: true, customer: true },
    });
  }
}
