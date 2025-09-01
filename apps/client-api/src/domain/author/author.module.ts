import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Author } from '@watch/database';
import { ContributorController } from './controller';
import { ContributorRepository } from './repository';
import { ContributorService } from './service';

@Module({
  imports: [TypeOrmModule.forFeature([Author])],
  controllers: [ContributorController],
  providers: [ContributorService, ContributorRepository],
})
export class ContributerModule {}
