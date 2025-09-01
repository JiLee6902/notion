import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthPublicController } from './controller';
import { AuthService, TokenService } from './service';
import { JwtStrategy } from './strategy';
import { JwtAuthGuard } from './guard';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as process from 'node:process';
import { AuthRepository, TokenRepository } from './repository';
import { Admin, AdminRefreshToken } from '@watch/database';
import { RolesGuard } from '@watch/common';
import { RedisModule } from '@watch/redis';
import { AuthPrivateController } from './controller/auth-private.controller';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: {
        expiresIn: process.env.JWT_ACCESS_EXPIRATION_MILLISECONDS,
      },
    }),
    TypeOrmModule.forFeature([Admin, AdminRefreshToken]),
  ],
  controllers: [AuthPublicController, AuthPrivateController],
  providers: [
    AuthService,
    AuthRepository,
    TokenService,
    TokenRepository,
    JwtStrategy,
    JwtAuthGuard,
    RolesGuard,
  ],
  exports: [JwtAuthGuard, RolesGuard],
})
export class AuthModule {}
