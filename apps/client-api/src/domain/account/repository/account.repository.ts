import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Customer,
  CustomerPublicInfo,
  CustomerRefreshToken,
} from '@watch/database';
import { AccountError, ErrorHandlerService, TokenError } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { QueryRunner, Repository } from 'typeorm';

@Injectable()
export class AccountRepository {
  constructor(
    private readonly logger: AppLoggerService,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(CustomerRefreshToken)
    private readonly customerRefreshTokenRepository: Repository<CustomerRefreshToken>,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(AccountRepository.name);
    this.logger.setContext(AccountRepository.name);
  }

  async findAccountByUserId(
    customerId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<any> {
    this.logger.log('Finding account by customer ID', { customerId });
    try {
      if (queryRunner) {
        return await queryRunner.manager.findOne(Customer, {
          where: { id: customerId },
          relations: {
            customerPublicInfo: {
              translations: true,
            },
          },
        });
      }
      return await this.customerRepository.findOne({
        where: { id: customerId },
        relations: {
          customerPublicInfo: {
            translations: true,
          },
        },
      });
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_GET_ACCOUNT,
        error,
        { customerId },
      );
    }
  }

  async existsByCustomerId(
    customerId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<boolean> {
    this.logger.log('Finding account by customer ID', { customerId });
    try {
      if (queryRunner) {
        const count = await queryRunner.manager.count('Customer', {
          where: { id: customerId },
        });
        return count > 0;
      }
      const count = await this.customerRepository.count({
        where: { id: customerId },
      });
      return count > 0;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_CHECKING_ACCOUNT_EXISTENCE,
        error,
        { customerId },
      );
    }
  }

  async updateAccount(
    customerId: string,
    customerPartial: Partial<Customer>,
    queryRunner: QueryRunner | null = null,
  ) {
    this.logger.log('Updating account', { customerId, customerPartial });
    try {
      if (queryRunner) {
        await queryRunner.manager.update(
          'Customer',
          { id: customerId },
          customerPartial,
        );
      }
      await this.customerRepository.update({ id: customerId }, customerPartial);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_UPDATE_ACCOUNT,
        error,
        { customerId, customerPartial },
      );
    }
  }

  async revokeAllCustomerRefreshTokens(
    customerId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<void> {
    try {
      this.logger.log(`Revoking all refresh tokens for customer`, {
        customerId,
      });

      let result;
      if (queryRunner) {
        result = await queryRunner.manager.delete(CustomerRefreshToken, {
          customer: { id: customerId },
        });
      } else {
        result = await this.customerRefreshTokenRepository.delete({
          customer: { id: customerId },
        });
      }

      this.logger.log(
        `Revoked ${result.affected || 0} refresh tokens for customer: ${customerId}`,
      );
    } catch (error) {
      this.errorHandlerService.handleError(
        TokenError.ERROR_WHILE_REVOKE_TOKEN,
        error,
        { customerId },
      );
    }
  }
}
