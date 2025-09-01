import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CustomerPublicInfo } from '@watch/database/entities/customer-public-info.entity';
import { AccountError, ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { QueryRunner, Repository } from 'typeorm';

@Injectable()
export class CustomerPublicInfoRepository {
  constructor(
    @InjectRepository(CustomerPublicInfo)
    private readonly customerPublicInfoRepo: Repository<CustomerPublicInfo>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(CustomerPublicInfoRepository.name);
    this.logger.setContext(CustomerPublicInfoRepository.name);
  }

  /**
   * Check if customer public info exists by customer ID
   * @param customerId The customer ID
   * @param queryRunner Optional query runner for transaction support
   * @return True if exists, false otherwise
   */
  async existsByCustomerId(
    customerId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<boolean> {
    this.logger.log('Checking if customer public info exists', { customerId });
    try {
      if (queryRunner) {
        const count = await queryRunner.manager.count(CustomerPublicInfo, {
          where: { customer: { id: customerId } },
        });
        return count > 0;
      }
      const count = await this.customerPublicInfoRepo.count({
        where: { customer: { id: customerId } },
      });
      return count > 0;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_CHECKING_CUSTOMER_PUBLIC_INFO_EXISTENCE,
        error,
        { customerId },
      );
    }
  }

  async getByCustomerId(
    customerId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<any> {
    this.logger.log('Getting account public info', { customerId });
    try {
      if (queryRunner) {
        return await queryRunner.manager.findOne(CustomerPublicInfo, {
          where: { customer: { id: customerId } },
          relations: ['translations'],
        });
      }
      return await this.customerPublicInfoRepo.findOne({
        where: { customer: { id: customerId } },
        relations: ['translations'],
      });
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_GET_ACCOUNT_PUBLIC_INFO,
        error,
        { customerId },
      );
    }
  }

  async create(
    customerId: string,
    customerPublicInfoPartial: Partial<CustomerPublicInfo>,
    queryRunner: QueryRunner | null = null,
  ) {
    this.logger.log('Creating customer public info', { customerId });
    try {
      let id: string;
      if (queryRunner) {
        const customerPublicInfo = await queryRunner.manager.save(
          CustomerPublicInfo,
          customerPublicInfoPartial,
        );
        id = customerPublicInfo.id;
      } else {
        const customerPublicInfo = await this.customerPublicInfoRepo.save(
          customerPublicInfoPartial,
        );
        id = customerPublicInfo.id;
      }
      this.logger.log('Customer public info created successfully', { id });
      return id;
    } catch (error) {
      this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_CREATE_CUSTOMER_PUBLIC_INFO,
        error,
        { customerId, customerPublicInfoPartial },
      );
    }
  }

  async update(
    customerId: string,
    customerPublicInfoPartial: Partial<CustomerPublicInfo>,
    queryRunner: QueryRunner,
  ) {
    this.logger.log('Updating customer public info', {
      customerId,
      customerPublicInfoPartial,
    });
    try {
      if (queryRunner) {
        await queryRunner.manager.update(
          CustomerPublicInfo,
          { customer: { id: customerId } },
          customerPublicInfoPartial,
        );
      } else {
        await this.customerPublicInfoRepo.update(
          { customer: { id: customerId } },
          customerPublicInfoPartial,
        );
      }
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_UPDATE_CUSTOMER_PUBLIC_INFO,
        error,
        { customerId, customerPublicInfoPartial },
      );
    }
  }
}
