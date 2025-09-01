import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { ProfilePublicRepository } from '../repository';
import { FilterProfileRequest } from '../dto';
import {
  ErrorHandlerService,
  NotFoundException,
  ProfileError,
} from '@watch/error';
import { ProfilePreviewResponse } from '../dto/profile-preview.dto';

@Injectable()
export class ProfilePublicService {
  constructor(
    private readonly profilePublicRepository: ProfilePublicRepository,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(ProfilePublicService.name);
    this.errorHandlerService.setContext(ProfilePublicService.name);
    this.logger.log(`${ProfilePublicService.name} initialized`);
  }

  async filter(query: FilterProfileRequest) {
    try {
      this.logger.log('Filtering profiles', { query });
      return await this.profilePublicRepository.filter(query);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ProfileError.ERROR_WHILE_FILTER_PROFILES,
        error,
        { query },
      );
    }
  }

  /** Retrieves a profile preview by ID.
   * @param id - The ID of the profile to retrieve.
   * @returns A promise that resolves to the profile preview.
   */
  async getProfilePreview(id: string): Promise<ProfilePreviewResponse> {
    this.logger.log('Getting profile preview preview', { id });
    try {
      const profilePreview =
        await this.profilePublicRepository.findProfilePreviewById(id);
      if (!profilePreview) {
        throw new NotFoundException(ProfileError.PROFILE_NOT_FOUND);
      }
      return profilePreview;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ProfileError.ERROR_WHILE_FIND_PROFILE_BY_ID,
        error,
        { id },
      );
    }
  }
}
