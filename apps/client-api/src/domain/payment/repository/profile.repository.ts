import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Profile } from '@watch/database/entities';
import { QueryRunner, Repository } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, ProfileError } from '@watch/error';

@Injectable()
export class ProfileRepository {
  constructor(
    @InjectRepository(Profile)
    private readonly profileRepository: Repository<Profile>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(ProfileRepository.name);
    this.errorHandlerService.setContext(ProfileRepository.name);
    this.logger.log(`${ProfileRepository.name} initialized`);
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
   * Get the name of a profile from its translations
   * @param profile The profile entity
   * @returns The name of the profile or 'Profile' if no translations are available
   */
  getProfileName(profile: Profile): string {
    if (profile.translations?.length > 0) {
      return profile.translations[0].name;
    }
    return 'Profile';
  }
}
