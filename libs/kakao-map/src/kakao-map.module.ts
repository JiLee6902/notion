import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { KakaoMapService } from './kakao-map.service';

@Module({
  imports: [ConfigModule],
  providers: [KakaoMapService],
  exports: [KakaoMapService],
})
export class KakaoMapModule {}
