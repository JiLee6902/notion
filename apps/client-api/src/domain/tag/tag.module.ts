import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Tag } from '@watch/database';
import { TagPublicController } from './controller';
import { TagRepository } from './repository/tag.repository';
import { TagService } from './service';

@Module({
  imports: [TypeOrmModule.forFeature([Tag])],
  controllers: [TagPublicController],
  providers: [TagService, TagRepository],
  exports: [TagService, TagRepository],
})
export class TagModule {}
