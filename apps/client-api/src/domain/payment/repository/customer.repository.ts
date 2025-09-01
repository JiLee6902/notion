import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Customer } from '@watch/database/entities';
import { Repository, QueryRunner } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import {
  CustomerError,
  InternalServerErrorException,
  ErrorHandlerService,
} from '@watch/error';

@Injectable()
export class CustomerRepository {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(CustomerRepository.name);
    this.errorHandlerService.setContext(CustomerRepository.name);
    this.logger.log(`${CustomerRepository.name} initialized`);
  }

  /**
   * Find a customer by their ID
   * @param customerId The ID of the customer to find
   * @param queryRunner Optional query runner for transactions
   * @returns The found customer or null if not found
   */
  async findById(
    customerId: string,
    queryRunner?: QueryRunner,
  ): Promise<Customer | null> {
    this.logger.log('Finding customer by ID', { customerId });

    try {
      let customer: Customer | null;

      if (queryRunner) {
        customer = await queryRunner.manager.findOne(Customer, {
          where: { id: customerId },
        });
      } else {
        customer = await this.customerRepository.findOne({
          where: { id: customerId },
        });
      }

      if (!customer) {
        this.logger.log('Customer not found', { customerId });
        return null;
      }

      return customer;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_FIND_CUSTOMER_BY_ID,
        error,
        { customerId },
      );
    }
  }
}
