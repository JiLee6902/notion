import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Customer } from '@watch/database';
import { Repository } from 'typeorm';

@Injectable()
export class CustomerRepository {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
  ) {}

  async findCustomer(limit: number, page: number) {
    return this.customerRepository.find({
      take: limit,
      skip: (page - 1) * limit,
      where: {
        active: true,
      },
    });
  }
}
