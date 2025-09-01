import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RedisModule } from '@watch/redis';
import { GoogleMapsModule as GoogleMapsLibModule } from '@watch/google-maps';
import { ErrorModule } from '@watch/error';
import { LoggerModule } from '@watch/logger';
import { MapsController } from './controller';
import { GoogleMapsService, KakaoMapsService, MapsService } from './service';
import { RateLimitGuard } from '@watch/common/guards/rate-limit.guard';
import { KakaoMapModule } from '@watch/kakao-map';

@Module({
  imports: [
    ConfigModule,
    RedisModule,
    GoogleMapsLibModule,
    KakaoMapModule,
    ErrorModule,
    LoggerModule,
  ],
  controllers: [MapsController],
  providers: [MapsService, KakaoMapsService, GoogleMapsService, RateLimitGuard],
  exports: [MapsService, KakaoMapsService, GoogleMapsService, RateLimitGuard],
})
export class MapsModule {}
