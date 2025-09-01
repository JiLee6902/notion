import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Customer } from '@watch/database';
import { AuthError, InternalServerErrorException } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { DataSource, FindManyOptions, QueryRunner, Repository } from 'typeorm';

@Injectable()
export class AuthRepository {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(AuthRepository.name);
    this.logger.log('Auth Repository initialized');
  }

  async findCustomerById(
    id: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<Customer | null> {
    try {
      this.logger.log(`Finding customer by ID`, { id });
      let customer: Customer | PromiseLike<Customer | null> | null;
      if (queryRunner) {
        customer = await queryRunner.manager.findOne(Customer, {
          where: { id },
        });
      } else {
        customer = await this.customerRepository.findOne({ where: { id } });
      }
      if (customer) {
        this.logger.log(`Customer found with ID`, { id });
      } else {
        this.logger.warn(`No customer found with ID`, { id });
      }
      return customer;
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(error.getResponse(), { id }, error.stack);
        throw error;
      } else {
        this.logger.error(
          AuthError.ERROR_WHILE_FIND_EMPLOYEE,
          { id },
          error.stack,
        );
        throw new InternalServerErrorException(
          AuthError.ERROR_WHILE_FIND_EMPLOYEE,
        );
      }
    }
  }

  async findCustomerByEmail(
    email: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<Customer | null> {
    try {
      this.logger.log(`Finding customer by email`, { email });
      let customer: Customer | PromiseLike<Customer | null> | null;
      if (queryRunner) {
        customer = await queryRunner.manager.findOne(Customer, {
          where: { email },
        });
      } else {
        customer = await this.customerRepository.findOne({ where: { email } });
      }
      if (customer) {
        this.logger.debug(`Customer found with email`, { email });
      } else {
        this.logger.debug(`No customer found with email`, { email });
      }
      return customer;
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(error.getResponse(), { email }, error.stack);
        throw error;
      } else {
        this.logger.error(
          AuthError.ERROR_WHILE_FIND_EMPLOYEE,
          { email },
          error.stack,
        );
        throw new InternalServerErrorException(
          AuthError.ERROR_WHILE_FIND_EMPLOYEE,
        );
      }
    }
  }

  /**
   * Finds a customer by their username.
   * @param username - The username of the customer to find.
   * @param queryRunner - Optional QueryRunner for transaction management.
   * @returns A promise that resolves to the found Customer or null if not found.
   */
  async findCustomerByUsername(
    username: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<Customer | null> {
    try {
      this.logger.log(`Finding customer by username`, { username });
      let customer: Customer | PromiseLike<Customer | null> | null;
      if (queryRunner) {
        customer = await queryRunner.manager.findOne(Customer, {
          where: { username },
        });
      } else {
        customer = await this.customerRepository.findOne({
          where: { username },
        });
      }
      if (customer) {
        this.logger.debug(`Customer found with username`, { username });
      } else {
        this.logger.debug(`No customer found with username`, { username });
      }
      return customer;
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(error.getResponse(), { username }, error.stack);
        throw error;
      } else {
        this.logger.error(
          AuthError.ERROR_WHILE_FIND_EMPLOYEE,
          { username },
          error.stack,
        );
        throw new InternalServerErrorException(
          AuthError.ERROR_WHILE_FIND_EMPLOYEE,
        );
      }
    }
  }

  /**
   * Checks if a customer exists by their username.
   * @param username - The username to check.
   * @param queryRunner - Optional QueryRunner for transaction management.
   * @returns A promise that resolves to true if the customer exists, false otherwise.
   */
  async existCustomerByUsername(
    username: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<boolean> {
    try {
      this.logger.log(`Checking if customer exists by username`, { username });
      let exists: boolean;
      const options: FindManyOptions<Customer> = {
        where: { username },
        withDeleted: true,
      };
      if (queryRunner) {
        exists = await queryRunner.manager.exists(Customer, options);
      } else {
        exists = await this.customerRepository.exists(options);
      }
      this.logger.log(`Customer existence check completed`, {
        username,
        exists,
      });
      return exists;
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(error.getResponse(), { username }, error.stack);
        throw error;
      } else {
        this.logger.error(
          AuthError.ERROR_WHILE_CHECK_CUSTOMER_EXISTENCE,
          { username },
          error.stack,
        );
        throw new InternalServerErrorException(
          AuthError.ERROR_WHILE_CHECK_CUSTOMER_EXISTENCE,
        );
      }
    }
  }

  async existCustomerByEmail(
    email: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<boolean> {
    try {
      this.logger.log(`Checking if customer exists by email`, { email });
      let exists: boolean;
      if (queryRunner) {
        exists = await queryRunner.manager.exists(Customer, {
          where: { email },
        });
      } else {
        exists = await this.customerRepository.exists({ where: { email } });
      }
      this.logger.log(`Customer existence check completed`, { email, exists });
      return exists;
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(error.getResponse(), { email }, error.stack);
        throw error;
      } else {
        this.logger.error(
          AuthError.ERROR_WHILE_CHECK_CUSTOMER_EXISTENCE,
          { email },
          error.stack,
        );
        throw new InternalServerErrorException(
          AuthError.ERROR_WHILE_CHECK_CUSTOMER_EXISTENCE,
        );
      }
    }
  }

  async createCustomer(
    customer: Partial<Customer>,
    queryRunner: QueryRunner | null = null,
  ): Promise<Customer> {
    try {
      this.logger.log(`Registering customer`, { customer });
      let registeredCustomer: Customer | PromiseLike<Customer | null> | null;
      if (queryRunner) {
        registeredCustomer = await queryRunner.manager.save(Customer, customer);
      } else {
        registeredCustomer = await this.customerRepository.save(customer);
      }
      if (registeredCustomer) {
        this.logger.log(`Customer registered`, { customer });
      } else {
        this.logger.warn(`Customer not registered`, { customer });
      }
      return registeredCustomer;
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(error.getResponse(), { customer }, error.stack);
        throw error;
      } else {
        this.logger.error(
          AuthError.ERROR_WHILE_CREATE_CUSTOMER,
          { customer },
          error.stack,
        );
        throw new InternalServerErrorException(
          AuthError.ERROR_WHILE_CREATE_CUSTOMER,
        );
      }
    }
  }
}
