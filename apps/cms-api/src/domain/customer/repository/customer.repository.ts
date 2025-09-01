import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Page, ValueLabelResponse } from '@watch/common';
import { Customer } from '@watch/database';
import {
  CustomerError,
  ErrorHandlerService,
  NotFoundException,
} from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { In, QueryRunner, Repository, UpdateResult } from 'typeorm';
import { CustomerDto, FilterCustomerRequest } from '../dto';

@Injectable()
export class CustomerRepository {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(CustomerRepository.name);
    this.logger.setContext(CustomerRepository.name);
    this.logger.log(`${CustomerRepository.name} initialized`);
  }

  async createCustomer(
    customerPartial: Partial<Customer>,
    queryRunner: QueryRunner | null = null,
  ): Promise<Customer> {
    try {
      this.logger.log('Creating customer', { customerPartial });
      let customer: Customer | PromiseLike<Customer | null> | null;
      if (queryRunner) {
        customer = await queryRunner.manager.save(Customer, customerPartial);
      } else {
        customer = await this.customerRepository.save(customerPartial);
      }
      return customer;
    } catch (error) {
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_CREATE_CUSTOMER,
        error,
        { customerPartial },
      );
    }
  }

  async findCustomerById(
    id: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<Customer | null> {
    try {
      this.logger.log('Finding customer by id', { id });
      let customer: Customer | PromiseLike<Customer | null> | null;
      if (queryRunner) {
        customer = await queryRunner.manager.findOne(Customer, {
          where: { id: id },
          relations: ['customerPublicInfo'],
        });
      } else {
        customer = await this.customerRepository.findOne({
          where: { id },
          relations: ['customerPublicInfo'],
        });
      }
      return customer;
    } catch (error) {
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_FIND_CUSTOMER_BY_ID,
        error,
        { id },
      );
    }
  }

  async updateCustomer(
    id: string,
    customerPartial: Partial<Customer>,
    queryRunner: QueryRunner | null = null,
  ): Promise<UpdateResult> {
    try {
      this.logger.log('Updating customer', { id, customerPartial });

      let result: UpdateResult;

      if (queryRunner) {
        result = await queryRunner.manager.update(
          Customer,
          id,
          customerPartial,
        );
      } else {
        result = await this.customerRepository.update(id, customerPartial);
      }

      if (result.affected === 0) {
        throw new NotFoundException(CustomerError.CUSTOMER_NOT_FOUND);
      }

      return result;
    } catch (error) {
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_UPDATE_CUSTOMER,
        error,
        { id, customerPartial },
      );
    }
  }

  async softDeleteById(id: string, queryRunner: QueryRunner | null = null) {
    try {
      this.logger.log('Soft deleting customer by id', { id });
      let result: UpdateResult;
      const softDeleteParam = {
        deletedAt: new Date(),
        active: false,
      };
      if (queryRunner) {
        result = await queryRunner.manager.update(
          Customer,
          id,
          softDeleteParam,
        );
      } else {
        result = await this.customerRepository.update(id, softDeleteParam);
      }
      if (result.affected === 0) {
        throw new NotFoundException(CustomerError.CUSTOMER_NOT_FOUND);
      }
    } catch (error) {
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_DELETE_CUSTOMER,
        error,
        { id },
      );
    }
  }

  async softDeleteByIds(ids: string[], queryRunner: QueryRunner | null = null) {
    try {
      this.logger.log('Soft deleting customer by ids', { ids });
      let result: UpdateResult;
      const softDeleteParam = {
        deletedAt: new Date(),
        active: false,
      };
      if (queryRunner) {
        result = await queryRunner.manager.update(
          Customer,
          { id: In(ids) },
          softDeleteParam,
        );
      } else {
        result = await this.customerRepository.update(
          { id: In(ids) },
          softDeleteParam,
        );
      }
      if (result.affected === 0) {
        throw new NotFoundException(CustomerError.CUSTOMER_NOT_FOUND);
      }
    } catch (error) {
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_DELETE_MULTIPLE_CUSTOMERS,
        error,
        { ids },
      );
    }
  }

  async filter(query: FilterCustomerRequest): Promise<Page> {
    try {
      this.logger.log('Filtering customers', { query });
      const queryBuilder =
        this.customerRepository.createQueryBuilder('customer');

      if (query.keyword) {
        const searchPattern = query.keyword
          .split(/\s+/)
          .map((term) => `${term}:*`)
          .join(' & ');

        if (searchPattern) {
          queryBuilder.where(
            "customer.search_vector @@ to_tsquery('simple', :searchPattern)",
            { searchPattern },
          );
        }
      }

      queryBuilder
        .orderBy(`customer.${query.sort_by}`, query.sort_direction)
        .skip((query.page - 1) * query.limit)
        .take(query.limit);

      const [contents, total] = await queryBuilder.getManyAndCount();
      const customers = contents.map((customer) => {
        return CustomerDto.fromEntity(customer);
      });
      return Page.map(customers, total, query);
    } catch (error) {
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_FILTER_CUSTOMERS,
        error,
        { query },
      );
    }
  }

  async labelValueResponse(query: FilterCustomerRequest): Promise<Page> {
    try {
      this.logger.log('Filtering customers', { query });
      const queryBuilder =
        this.customerRepository.createQueryBuilder('customer');

      if (query.keyword) {
        const searchPattern = query.keyword
          .split(/\s+/)
          .map((term) => `${term}:*`)
          .join(' & ');

        if (searchPattern) {
          queryBuilder.where(
            "customer.search_vector @@ to_tsquery('simple', :searchPattern)",
            { searchPattern },
          );
        }
      }

      queryBuilder
        .orderBy(`customer.${query.sort_by}`, query.sort_direction)
        .skip((query.page - 1) * query.limit)
        .take(query.limit);

      const [contents, total] = await queryBuilder.getManyAndCount();
      const customers = contents.map((customer) => {
        return ValueLabelResponse.from(customer.id, customer.username);
      });
      return Page.map(customers, total, query);
    } catch (error) {
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_FILTER_CUSTOMERS,
        error,
        { query },
      );
    }
  }

  async existsByEmail(
    email: string,
    queryRunner?: QueryRunner,
  ): Promise<boolean> {
    try {
      this.logger.log('Checking if customer exists by email', { email });

      if (queryRunner) {
        return (
          (await queryRunner.manager.count(Customer, {
            where: { email: email, active: true },
          })) > 0
        );
      }
      return (
        (await this.customerRepository.count({
          where: { email, active: true },
        })) > 0
      );
    } catch (error) {
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_CHECKING_CUSTOMER_EMAIL,
        error,
        { email },
      );
    }
  }
}
