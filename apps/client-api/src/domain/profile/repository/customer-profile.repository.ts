import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CustomerProfile, Profile } from '@watch/database';
import { QueryRunner, Repository } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import {
  CustomerProfileError,
  InternalServerErrorException,
} from '@watch/error';

@Injectable()
export class CustomerProfileRepository {
  constructor(
    @InjectRepository(CustomerProfile)
    private readonly customerProfileRepository: Repository<CustomerProfile>,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(CustomerProfileRepository.name);
    this.logger.log(`${CustomerProfileRepository.name} initialized`);
  }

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
