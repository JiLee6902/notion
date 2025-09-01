import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolesGuard } from '@watch/common';
import { Customer, CustomerRefreshToken } from '@watch/database';
import { KafkaConfigService, KafkaProducerService } from '@watch/kafka-core';
import * as process from 'node:process';
import { AuthPrivateController, AuthPublicController } from './controller';
import { JwtAuthGuard } from './guard';
import { AuthRepository, TokenRepository } from './repository';
import { AuthService, TokenService } from './service';
import { JwtStrategy } from './strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: {
        expiresIn: process.env.JWT_ACCESS_EXPIRATION_MILLISECONDS,
      },
    }),
    TypeOrmModule.forFeature([Customer, CustomerRefreshToken]),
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
    KafkaProducerService,
    KafkaConfigService,
  ],
  exports: [JwtAuthGuard, AuthRepository, TokenService, RolesGuard],
})
export class AuthModule {}
