import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { AppLoggerService } from '@watch/logger';

import { CustomerError, ErrorHandlerService } from '@watch/error';
import { CustomerMapper } from '../dto';
import { CustomerRepository } from '../repository';

@Injectable()
export class CustomerService {
  constructor(
    private customerRepository: CustomerRepository,

    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(CustomerService.name);
    this.logger.log('Customer Service initialized');
  }

  async get(id: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const customer = await this.customerRepository.findCustomerById(
        id,
        queryRunner,
      );
      await queryRunner.commitTransaction();
      if (!customer) {
        throw new NotFoundException(CustomerError.CUSTOMER_NOT_FOUND);
      }

      return CustomerMapper.toResponse(customer);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_FIND_CUSTOMER_BY_ID,
        error,
        { id },
      );
    } finally {
      await queryRunner.release();
    }
  }
}
