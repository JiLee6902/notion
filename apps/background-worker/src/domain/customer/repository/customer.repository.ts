import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Customer, CustomerStatus } from '@watch/database';
import { AppLoggerService } from '@watch/logger';
import { DataSource, LessThanOrEqual, Repository } from 'typeorm';

@Injectable()
export class CustomerRepository {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(CustomerRepository.name);
    this.logger.log('Customer Repository initialized');
  }

  async updateCustomersToPermanentlyDeleted() {
    const now = new Date();

    await this.customerRepository.update(
      {
        status: CustomerStatus.DELETED,
        scheduledDeleteAt: LessThanOrEqual(now),
      },
      {
        status: CustomerStatus.PERMANENTLY_DELETED,
      },
    );
  }
}
