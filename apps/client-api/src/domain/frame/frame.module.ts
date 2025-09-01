import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Frame } from '@watch/database';
import { FrameService } from './service';
import { FrameRepository } from './repository';
import { FrameController } from './controller';

@Module({
  imports: [TypeOrmModule.forFeature([Frame])],
  controllers: [FrameController],
  providers: [FrameService, FrameRepository],
  exports: [FrameRepository, FrameService],
})
export class FrameModule {}
