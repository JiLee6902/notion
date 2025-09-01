import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { ProfilePrivateService } from '../service';
import { DtoResponse, PageResponse } from '@watch/common';
import { ErrorHandlerService, ProfileError } from '@watch/error';
import { FilterProfileRequest, ProfilePrivateDto } from '../dto';
import { JwtAuthGuard } from '../../auth';

@ApiTags('Profile - Private')
@Controller('/api/private/v1/profiles')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class ProfilePrivateController {
  constructor(
    private readonly profilePrivateService: ProfilePrivateService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(ProfilePrivateController.name);
    this.errorHandlerService.setContext(ProfilePrivateController.name);
    logger.log(`${ProfilePrivateController.name} initialized`);
  }

  @ApiOperation({
    summary: 'Get purchased profiles',
    description: 'Get all profiles that the current user has purchased',
  })
  @ApiResponse({
    status: 200,
    description: 'Purchased profiles retrieved successfully',
    type: PageResponse<ProfilePrivateDto>,
  })
  @Get('purchased')
  async getPurchasedProfiles(
    @Query() query: FilterProfileRequest,
    @Req() req: any,
  ): Promise<PageResponse<ProfilePrivateDto>> {
    const customerId = req.user.id;
    this.logger.log('Getting purchased profiles', { customerId, query });
    try {
      if (customerId) {
        query.currentUserId = customerId;
      }
      const profiles =
        await this.profilePrivateService.getPurchasedProfiles(query);
      this.logger.log(`Purchased profiles retrieved successfully`, {
        count: profiles.contents.length,
      });
      return PageResponse.ok<ProfilePrivateDto>(
        profiles.pagination,
        profiles.contents,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ProfileError.ERROR_WHILE_GET_PURCHASED_PROFILES,
        error,
        { customerId, query },
      );
    }
  }

  @ApiOperation({
    summary: 'Get detail profiles which customer has bought',
    description: 'Get detail profiles which customer has bought',
  })
  @ApiResponse({
    status: 200,
    description: 'Profile found successfully',
    type: ProfilePrivateDto,
  })
  @Get(':id')
  async getProfileById(
    @Param('id') profileId: string,
    @Req() req: any,
  ): Promise<DtoResponse<ProfilePrivateDto>> {
    this.logger.log('Get profile by ID', { profileId, userId: req.user.id });
    try {
      const customerId = req.user.id;
      const profile = await this.profilePrivateService.getProfileById(
        profileId,
        customerId,
      );
      this.logger.log(`Profile found successfully`, { profile });
      return DtoResponse.ok<ProfilePrivateDto>(profile);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ProfileError.ERROR_WHILE_FIND_PROFILE_BY_ID,
        error,
        { profileId, userId: req.user.id },
      );
    }
  }
}
