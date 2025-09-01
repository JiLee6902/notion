import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import {
  BadRequestException,
  CustomerProfileError,
  ErrorHandlerService,
  ProfileError,
} from '@watch/error';
import { FilterProfileRequest, ProfilePrivateDto } from '../dto';
import {
  CustomerProfileRepository,
  ProfilePrivateRepository,
} from '../repository';
import { QueryRunner } from 'typeorm';
import { Profile } from '@watch/database';
import { RepoSection } from '@watch/common';

@Injectable()
export class ProfilePrivateService {
  constructor(
    private readonly profilePrivateRepository: ProfilePrivateRepository,
    private readonly customerProfileRepository: CustomerProfileRepository,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(ProfilePrivateService.name);
    this.errorHandlerService.setContext(ProfilePrivateService.name);
    this.logger.log(`${ProfilePrivateService.name} initialized`);
  }

  /**
   * Get a profile by ID for a specific customer.
   * This method checks if the customer has bought the profile before returning it.
   *
   * @param profileId - The ID of the profile to retrieve.
   * @param customerId - The ID of the customer requesting the profile.
   * @returns A ProfilePrivateDto containing the profile details.
   */
  async getProfileById(
    profileId: string,
    customerId: string,
  ): Promise<ProfilePrivateDto> {
    this.logger.log('Get profile by ID', { profileId, customerId });
    try {
      // Check if a customer has bought the profile
      await this._checkIfCustomerBoughtProfile(profileId, customerId);

      // Fetch the profile details
      const profile = await this._getProfileById(profileId);

      this.logger.log(`Profile found successfully`, { profile });
      // Return the profile DTO
      return ProfilePrivateDto.fromEntity(profile);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ProfileError.ERROR_WHILE_FIND_PROFILE_BY_ID,
        error,
        { profileId, customerId },
      );
    }
  }

  /**
   * Private method to fetch a profile by its ID.
   * This method is used internally and can be overridden for testing purposes.
   *
   * @param profileId - The ID of the profile to retrieve.
   * @param queryRunner - Optional QueryRunner for transaction management.
   * @returns A Profile entity.
   */
  private async _getProfileById(
    profileId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<Profile> {
    this.logger.log('Finding profile by id', { profileId });
    try {
      const profile = await this.profilePrivateRepository.findProfileById(
        profileId,
        queryRunner,
      );

      const sectionDisplayNames: Partial<Record<RepoSection, string>> = {
        [RepoSection.ART]: 'Art',
        [RepoSection.FUNCTION]: 'Function',
      };

      if (!profile) {
        throw new BadRequestException(ProfileError.PROFILE_NOT_FOUND);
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
   * Check if a customer has bought a specific profile.
   * This method is used internally to ensure that only purchased profiles are accessed.
   *
   * @param profileId - The ID of the profile to check.
   * @param customerId - The ID of the customer to check against.
   * @throws BadRequestException if the profile has not been bought by the customer.
   */
  private async _checkIfCustomerBoughtProfile(
    profileId: string,
    customerId: string,
  ) {
    this.logger.log('Checking if customer bought profile', {
      profileId,
      customerId,
    });
    try {
      const isBoughtProfile =
        await this.customerProfileRepository.existsByProfileIdAndCustomerId(
          profileId,
          customerId,
        );
      if (!isBoughtProfile) {
        this.logger.warn('Profile not bought by customer', {
          profileId,
          customerId,
        });
        throw new BadRequestException(CustomerProfileError.PROFILE_NOT_BOUGHT);
      }
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ProfileError.ERROR_WHILE_FIND_PROFILE_BY_ID,
        error,
        { profileId, userId: customerId },
      );
    }
  }

  /**
   * Get purchased profiles for the current user
   * @param query Filter request with pagination and search
   * @returns Page of purchased profiles
   */
  async getPurchasedProfiles(query: FilterProfileRequest) {
    try {
      this.logger.log('Getting purchased profiles', { query });
      return await this.profilePrivateRepository.getPurchasedProfiles(query);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ProfileError.ERROR_WHILE_GET_PURCHASED_PROFILES,
        error,
        { query },
      );
    }
  }
}
