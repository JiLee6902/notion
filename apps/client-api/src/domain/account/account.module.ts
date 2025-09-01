import { Module } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerRefreshToken } from '@watch/database';
import { CustomerPublicInfoTranlation } from '@watch/database/entities/customer-public-info-tranlation.entity';
import { CustomerPublicInfo } from '@watch/database/entities/customer-public-info.entity';
import { Customer } from '@watch/database/entities/customer.entity';
import { AccountPrivateController } from './controller/account-private.controller';
import { AccountPublicController } from './controller/account-public.controlle';
import { AccountRepository } from './repository/account.repository';
import { CustomerPublicInfoTranslationRepository } from './repository/customer-public-info-translation.repository';
import { CustomerPublicInfoRepository } from './repository/customer-public-info.repository';
import { CustomerTokenRepository } from './repository/customer-token.repository';
import { AccountService } from './service/account.service';
import { CustomerTokenService } from './service/customer-token.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Customer,
      CustomerPublicInfo,
      CustomerPublicInfoTranlation,
      CustomerRefreshToken,
    ]),
  ],
  controllers: [AccountPrivateController, AccountPublicController],
  providers: [
    AccountService,
    AccountRepository,
    CustomerPublicInfoRepository,
    CustomerPublicInfoTranslationRepository,
    CustomerTokenRepository,
    CustomerTokenService,
    JwtService,
  ],
})
export class AccountModule {}
