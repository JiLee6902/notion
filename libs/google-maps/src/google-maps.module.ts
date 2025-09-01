import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GoogleMapService } from './google-map.service';

@Module({
  imports: [ConfigModule],
  providers: [GoogleMapService],
  exports: [GoogleMapService],
})
export class GoogleMapsModule {}
