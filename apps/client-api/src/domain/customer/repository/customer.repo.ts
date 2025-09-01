import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Customer } from '@watch/database';
import { ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { DataSource, QueryRunner, Repository } from 'typeorm';

@Injectable()
export class CustomerRepository {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(CustomerRepository.name);
    this.logger.log('Auth Repository initialized');
  }

  async findCustomerById(
    id: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<Customer | null> {
    this.logger.log(`Finding customer by ID`, { id });
    let customer: Customer | PromiseLike<Customer | null> | null;
    if (queryRunner) {
      customer = await queryRunner.manager.findOne(Customer, {
        where: { id },
        relations: {
          author: {
            authorArticleTranslations: true,
          },
        },
      });
    } else {
      customer = await this.customerRepository.findOne({ where: { id } });
    }
    return customer;
  }
}
