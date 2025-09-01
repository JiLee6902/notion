import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from '@watch/database';
import { CustomerController } from './controller';
import { CustomerService } from './service';
import { CustomerRepository } from './repository';

@Module({
  imports: [TypeOrmModule.forFeature([Customer])],
  controllers: [CustomerController],
  providers: [CustomerService, CustomerController, CustomerRepository],
  exports: [CustomerService, CustomerController, CustomerRepository],
})
export class CustomerModule {}
