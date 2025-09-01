import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CustomerProfile } from '@watch/database/entities';
import { QueryRunner, Repository } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import {
  CustomerProfileError,
  ErrorHandlerService,
  InternalServerErrorException,
  OrderError,
} from '@watch/error';
import { PaymentStatus } from '@watch/common';

@Injectable()
export class CustomerProfileRepository {
  constructor(
    @InjectRepository(CustomerProfile)
    private readonly customerProfileRepository: Repository<CustomerProfile>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(CustomerProfileRepository.name);
    this.errorHandlerService.setContext(CustomerProfileRepository.name);
    this.logger.log(`${CustomerProfileRepository.name} initialized`);
  }

  /**
   * Check if a customer has already purchased a profile
   * @param customerId The ID of the customer
   * @param profileId The ID of the profile
   * @param queryRunner Optional query runner for transactions
   * @returns True if the customer has already purchased the profile, false otherwise
   */
  async existsByProfileIdAndCustomerId(
    profileId: string,
    customerId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<boolean> {
    this.logger.log('Checking if customer profile exists', {
      profileId,
      customerId,
    });
    try {
      if (queryRunner) {
        const count = await queryRunner.manager.count(CustomerProfile, {
          where: {
            profile: { id: profileId },
            customer: { id: customerId },
          },
        });
        return count > 0;
      }
      const count = await this.customerProfileRepository.count({
        where: {
          profile: { id: profileId },
          customer: { id: customerId },
        },
      });
      return count > 0;
    } catch (error) {
      this.logger.error(
        CustomerProfileError.ERROR_WHILE_CHECKING_CUSTOMER_PROFILE_EXISTS,
        { profileId, customerId },
        error.stack,
      );
      throw new InternalServerErrorException(
        CustomerProfileError.ERROR_WHILE_CHECKING_CUSTOMER_PROFILE_EXISTS,
      );
    }
  }
}
