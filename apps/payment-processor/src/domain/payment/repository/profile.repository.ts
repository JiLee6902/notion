import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Customer, CustomerProfile, Profile } from '@watch/database/entities';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import {
  CustomerProfileError,
  ErrorHandlerService,
  ProfileError,
} from '@watch/error';

@Injectable()
export class ProfileRepository {
  constructor(
    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
    @InjectRepository(CustomerProfile)
    private readonly customerProfileRepository: Repository<CustomerProfile>,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(ProfileRepository.name);
    this.errorHandlerService.setContext(ProfileRepository.name);
  }

  /**
   * Find a profile by its ID
   * @param profileId The ID of the profile to find
   * @param queryRunner Optional query runner for transactions
   * @returns The found profile or null if not found
   */
  async findById(
    profileId: string,
    queryRunner?: QueryRunner,
  ): Promise<Profile | null> {
    this.logger.log('Finding profile by ID', { profileId });

    try {
      let profile: Profile | null;

      if (queryRunner) {
        profile = await queryRunner.manager.findOne(Profile, {
          where: { id: profileId },
          relations: ['translations'],
        });
      } else {
        profile = await this.profileRepository.findOne({
          where: { id: profileId },
          relations: ['translations'],
        });
      }

      if (!profile) {
        this.logger.log('Profile not found', { profileId });
        return null;
      }

      return profile;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ProfileError.ERROR_WHILE_FIND_PROFILE_BY_ID,
        error,
        { profileId },
      );
    }
  }

  /**
   * Associate a profile with a customer
   * @param profile The profile to associate
   * @param customer The customer to associate with the profile
   * @param orderDetail The order details for the association
   * @param queryRunner Optional query runner for transactions
   * @returns The created customer-profile association
   */
  async createCustomerProfile(
    profile: Profile,
    customer: Customer,
    orderDetail: any,
    queryRunner?: QueryRunner,
  ): Promise<CustomerProfile> {
    this.logger.log('Associating profile with customer', {
      profileId: profile.id,
      customerId: customer.id,
    });

    try {
      // Create a new association
      const customerProfile = this.customerProfileRepository.create({
        profile: profile,
        customer: customer,
        orderDetail: orderDetail,
        purchasedAt: new Date(),
      });

      if (queryRunner) {
        await queryRunner.manager.save(customerProfile);
      } else {
        await this.customerProfileRepository.save(customerProfile);
      }

      this.logger.log('Profile associated with customer successfully', {
        profileId: profile.id,
        customerId: customer.id,
      });

      return customerProfile;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CustomerProfileError.ERROR_WHILE_CHECKING_CUSTOMER_PROFILE_EXISTS,
        error,
        { profileId: profile.id, customerId: customer.id },
      );
    }
  }

  /**
   * Check if a customer has access to a profile
   * @param profileId The ID of the profile
   * @param customerId The ID of the customer
   * @returns Whether the customer has access to the profile
   */
  async hasCustomerAccessToProfile(
    profileId: string,
    customerId: string,
  ): Promise<boolean> {
    this.logger.log('Checking if customer has access to profile', {
      profileId,
      customerId,
    });

    try {
      const count = await this.customerProfileRepository.count({
        where: {
          profile: { id: profileId },
          customer: { id: customerId },
        },
      });

      return count > 0;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CustomerProfileError.ERROR_WHILE_CHECKING_CUSTOMER_PROFILE_EXISTS,
        error,
        { profileId, customerId },
      );
    }
  }
}
