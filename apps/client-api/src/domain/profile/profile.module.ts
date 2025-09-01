import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerProfile, Profile, ProfileTranslation } from '@watch/database';
import { ProfilePublicController } from './controller';
import { ProfilePrivateService, ProfilePublicService } from './service';
import {
  CustomerProfileRepository,
  ProfilePrivateRepository,
  ProfilePublicRepository,
} from './repository';
import { ProfilePrivateController } from './controller/profile-private.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Profile, ProfileTranslation, CustomerProfile]),
  ],
  controllers: [ProfilePublicController, ProfilePrivateController],
  providers: [
    ProfilePublicService,
    ProfilePublicController,
    ProfilePublicRepository,
    ProfilePrivateService,
    ProfilePrivateController,
    ProfilePrivateRepository,
    CustomerProfileRepository,
  ],
})
export class ProfileModule {}
