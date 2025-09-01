import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Customer } from '@watch/database';
import { JwtAuthGuard } from '../auth';
import { CustomerController } from './controller';
import { CustomerRepository } from './repository';
import { CustomerService } from './service';

@Module({
  imports: [TypeOrmModule.forFeature([Customer])],
  controllers: [CustomerController],
  providers: [CustomerService, CustomerRepository, JwtAuthGuard],
})
export class CustomerModule {}
