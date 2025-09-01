import { Injectable } from '@nestjs/common';
import { MessageResponse } from '@watch/common';
import {
  CustomerError,
  ErrorHandlerService,
  NotFoundException,
  UnauthorizedException,
} from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { DataSource, QueryRunner } from 'typeorm';
import {
  CreateCustomerRequest,
  CustomerDto,
  DeleteMultipleCustomerRequest,
  FilterCustomerRequest,
  UpdateCustomerRequest,
} from '../dto';
import { CustomerRepository } from '../repository';

@Injectable()
export class CustomerService {
  constructor(
    private customerRepository: CustomerRepository,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(CustomerService.name);
    this.logger.setContext(CustomerService.name);
    this.logger.log(`${CustomerService.name} initialized`);
  }

  async create(
    createCustomerRequest: CreateCustomerRequest,
  ): Promise<CustomerDto> {
    this.logger.log('Creating customer', { createCustomerRequest });
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await this.checkMatchingConfirmPassword(
        createCustomerRequest.password,
        createCustomerRequest.confirmPassword,
      );

      await this.checkCustomerEmailExists(
        createCustomerRequest.email,
        queryRunner,
      );

      const customer = await this.customerRepository.createCustomer(
        await createCustomerRequest.toPartial(),
        queryRunner,
      );

      await queryRunner.commitTransaction();

      return await this.getCustomerById(customer.id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_CREATE_CUSTOMER,
        error,
        { createCustomerRequest },
      );
    } finally {
      await queryRunner.release();
    }
  }

  async update(
    id: string,
    updateCustomerRequest: UpdateCustomerRequest,
  ): Promise<CustomerDto> {
    this.logger.log('Updating customer', { id, updateCustomerRequest });
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await this.customerRepository.updateCustomer(
        id,
        await updateCustomerRequest.toPartial(),
        queryRunner,
      );

      await queryRunner.commitTransaction();

      return await this.getCustomerById(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_UPDATE_CUSTOMER,
        error,
        { id, updateCustomerRequest },
      );
    } finally {
      await queryRunner.release();
    }
  }

  async getCustomerById(id: string): Promise<CustomerDto> {
    try {
      this.logger.log('Getting customer by ID', { id });
      const customer = await this.customerRepository.findCustomerById(id);
      if (!customer) {
        throw new NotFoundException(CustomerError.CUSTOMER_NOT_FOUND);
      }
      return CustomerDto.fromEntity(customer);
    } catch (error) {
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_FIND_CUSTOMER_BY_ID,
        error,
        { id },
      );
    }
  }

  async delete(customerId: string): Promise<MessageResponse> {
    this.logger.log('Deleting customer', { customerId });
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await this.customerRepository.softDeleteById(customerId, queryRunner);

      await queryRunner.commitTransaction();

      return MessageResponse.ok('The customer has been successfully deleted');
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_DELETE_CUSTOMER,
        error,
        { customerId },
      );
    } finally {
      await queryRunner.release();
    }
  }

  async deleteMultiple(
    deleteMultipleCustomerRequest: DeleteMultipleCustomerRequest,
  ): Promise<MessageResponse> {
    this.logger.log('Delete multiple customers', {
      deleteMultipleCustomerRequest,
    });
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await this.customerRepository.softDeleteByIds(
        deleteMultipleCustomerRequest.ids,
        queryRunner,
      );

      await queryRunner.commitTransaction();

      return MessageResponse.ok('The customers have been successfully deleted');
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_DELETE_MULTIPLE_CUSTOMERS,
        error,
        { deleteMultipleCustomerRequest },
      );
    } finally {
      await queryRunner.release();
    }
  }

  async filter(query: FilterCustomerRequest) {
    try {
      this.logger.log('Filtering customers', { query });
      return await this.customerRepository.filter(query);
    } catch (error) {
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_FILTER_CUSTOMERS,
        error,
        { query },
      );
    }
  }

  async getLabelValue(query: FilterCustomerRequest) {
    try {
      this.logger.log('Filtering customers', { query });
      return await this.customerRepository.labelValueResponse(query);
    } catch (error) {
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_FILTER_CUSTOMERS,
        error,
        { query },
      );
    }
  }

  private async checkCustomerEmailExists(
    email: string,
    queryRunner: QueryRunner,
  ): Promise<boolean> {
    try {
      return await this.customerRepository.existsByEmail(email, queryRunner);
    } catch (error) {
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_CHECKING_CUSTOMER_EMAIL,
        error,
        { email },
      );
    }
  }

  private async checkMatchingConfirmPassword(
    password: string,
    confirmPassword: string,
  ) {
    if (password !== confirmPassword) {
      throw new UnauthorizedException(CustomerError.CONFIRM_PASSWORD_NOT_MATCH);
    }
  }
}
