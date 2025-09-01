import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { ProfilePublicService } from '../service';
import { DtoResponse, PageResponse } from '@watch/common';
import { ErrorHandlerService, ProfileError } from '@watch/error';
import { FilterProfileRequest, ProfilePublicDto } from '../dto';
import { JwtAuthGuard } from '../../auth';
import { ProfilePreviewResponse } from '../dto/profile-preview.dto';

@ApiTags('Profile - Public')
@Controller('/api/public/v1/profiles')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class ProfilePublicController {
  constructor(
    private readonly profilePublicService: ProfilePublicService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(ProfilePublicController.name);
    this.errorHandlerService.setContext(ProfilePublicController.name);
    logger.log(`${ProfilePublicController.name} initialized`);
  }

  @ApiOperation({
    summary: 'Get all profiles',
    description: 'Get all profiles',
  })
  @ApiResponse({
    status: 200,
    description: 'Profiles found successfully',
    type: ProfilePublicDto,
  })
  @Get()
  async filterProfiles(
    @Query() query: FilterProfileRequest,
    @Req() req?: any,
  ): Promise<PageResponse<ProfilePublicDto>> {
    this.logger.log('Filter profiles', { query });
    try {
      const customerId = req?.user?.id;
      if (customerId) {
        query.currentUserId = customerId;
      }
      const profiles = await this.profilePublicService.filter(query);
      this.logger.log(`Profiles filtered successfully`, { profiles });
      return PageResponse.ok<ProfilePublicDto>(
        profiles.pagination,
        profiles.contents,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ProfileError.ERROR_WHILE_FILTER_PROFILES,
        error,
        { query },
      );
    }
  }

  @ApiOperation({
    summary: 'Get profile preview by ID',
    description: 'Get profile preview by ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Profile preview found successfully',
    type: ProfilePreviewResponse,
  })
  @Get('/:id/preview')
  async getProfilePreview(
    @Param('id') profileId: string,
  ): Promise<DtoResponse<ProfilePreviewResponse>> {
    this.logger.log('Get profile preview', { profileId });
    try {
      const profile =
        await this.profilePublicService.getProfilePreview(profileId);
      this.logger.log(`Profile preview found successfully`, { profile });
      return DtoResponse.ok(profile);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ProfileError.ERROR_WHILE_GETTING_PROFILE_PREVIEW,
        error,
        { profileId },
      );
    }
  }
}
